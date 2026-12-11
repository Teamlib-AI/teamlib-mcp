import { execFile } from 'node:child_process';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { claudePluginPath, repoRoot } from './constants.ts';
import type { HookConfig, HookEvent, HookHandler, HookResult } from './types.ts';

/** Where a run of the hooks keeps its files: the plugin's data folder and the session's transcript. */
export interface HookRunPlace {
  dataDir: string;
  transcriptPath: string;
}

/**
 * Makes a fresh plugin data folder and an empty transcript, as Claude Code gives a new session. Pass the same place
 * to several hookRun calls to play several turns of one session.
 * Used by: the hook specs.
 * @see build/test/TESTING.md#phase-2-behaviour
 */
export async function hookPlaceMake(): Promise<HookRunPlace> {
  const dataDir = await mkdtemp(join(tmpdir(), 'teamlib-mcp-data-'));
  const transcriptPath = join(dataDir, 'transcript.jsonl');
  await writeFile(transcriptPath, '');
  return { dataDir, transcriptPath };
}

/**
 * Runs a plugin's hooks for one event the way Claude Code does, without Claude: reads the plugin's
 * `hooks/hooks.json` (`platforms/claude` unless another plugin folder is given), picks the matcher groups that match
 * (SessionStart on `source`), runs each command handler with the event's JSON on stdin and the plugin's variables
 * (`CLAUDE_PLUGIN_ROOT`, `CLAUDE_PLUGIN_DATA`, `CLAUDE_PLUGIN_OPTION_<KEY>`), and reads what the output gives Claude.
 * Only command hooks are run: prompt and agent hooks would call a model, which costs money, and MCP-tool hooks (the
 * capture hooks) need a connected server, so they are skipped here; the capture spec runs them through the real CLI.
 * Fails with ENOENT while the hooks are not built.
 * @see build/test/TESTING.md#phase-2-behaviour
 * @see https://code.claude.com/docs/en/hooks
 */
export async function hookRun(
  event: HookEvent,
  input: Record<string, unknown>,
  options: Record<string, string> = {},
  place?: HookRunPlace,
  pluginPath: string = claudePluginPath,
): Promise<HookResult> {
  const config = JSON.parse(await readFile(join(repoRoot, pluginPath, 'hooks', 'hooks.json'), 'utf8')) as HookConfig;
  const { dataDir, transcriptPath } = place ?? (await hookPlaceMake());
  const matchValue = event === 'SessionStart' ? input.source : undefined;
  const handlers = (config.hooks[event] ?? [])
    .filter((group) => matcherMatches(group.matcher, typeof matchValue === 'string' ? matchValue : ''))
    .flatMap((group) => group.hooks)
    .filter((handler) => handler.type !== 'mcp_tool');
  const stdin = JSON.stringify({
    session_id: 'test-session',
    transcript_path: transcriptPath,
    cwd: dataDir,
    hook_event_name: event,
    ...input,
  });

  const results: HookResult[] = [];
  for (const handler of handlers) {
    const output = await handlerRun(handler, stdin, pluginEnv(dataDir, options, pluginPath));
    results.push(outputRead(event, output));
  }
  return {
    context: textJoin(results.map((result) => result.context)),
    notice: textJoin(results.map((result) => result.notice)),
    stopAsk: textJoin(results.map((result) => result.stopAsk)),
  };
}

/**
 * Whether a hooks.json matcher selects a value: empty or `*` matches all; letters, digits, `_`, `-` and `|` are an
 * exact list; anything else is a regular expression (hooks reference, matchers).
 * Used by: hookRun.
 * @see https://code.claude.com/docs/en/hooks
 */
function matcherMatches(matcher: string | undefined, value: string): boolean {
  if (matcher === undefined || matcher === '' || matcher === '*') return true;
  if (/^[A-Za-z0-9_|-]+$/.test(matcher)) return matcher.split('|').includes(value);
  return new RegExp(matcher).test(value);
}

/**
 * The environment Claude Code gives a plugin's hook process, with each option as `CLAUDE_PLUGIN_OPTION_<KEY>`. The
 * Claude config folder is the run's data folder, so the machine's own plugin settings never leak into a test.
 * Used by: hookRun.
 * @see https://code.claude.com/docs/en/plugins-reference
 */
function pluginEnv(dataDir: string, options: Record<string, string>, pluginPath: string): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    CLAUDE_PLUGIN_ROOT: join(repoRoot, pluginPath),
    CLAUDE_PLUGIN_DATA: dataDir,
    CLAUDE_PROJECT_DIR: dataDir,
    CLAUDE_CONFIG_DIR: dataDir,
  };
  for (const [key, value] of Object.entries(options)) env[`CLAUDE_PLUGIN_OPTION_${key.toUpperCase()}`] = value;
  return env;
}

/**
 * Runs one command handler, in exec form when it has `args` and through bash otherwise, with `${CLAUDE_PLUGIN_ROOT}`
 * and `${CLAUDE_PLUGIN_DATA}` filled in as Claude Code fills them.
 * Used by: hookRun.
 * @see https://code.claude.com/docs/en/hooks
 */
async function handlerRun(handler: HookHandler, stdin: string, env: NodeJS.ProcessEnv): Promise<{ exitCode: number; stdout: string; stderr: string }> {
  if (handler.type !== 'command' || handler.command === undefined) {
    throw new Error(`Hook type "${handler.type}" is not run here: only command hooks run without a model call`);
  }
  const fill = (text: string): string =>
    text.replaceAll('${CLAUDE_PLUGIN_ROOT}', env.CLAUDE_PLUGIN_ROOT ?? '').replaceAll('${CLAUDE_PLUGIN_DATA}', env.CLAUDE_PLUGIN_DATA ?? '');
  const [file, args] = handler.args === undefined ? ['bash', ['-c', fill(handler.command)]] : [fill(handler.command), handler.args.map(fill)];

  return new Promise((resolve) => {
    const child = execFile(file, args, { env, timeout: 30_000 }, (error, stdout, stderr) => {
      const code = (error as { code?: unknown } | null)?.code;
      resolve({ exitCode: typeof code === 'number' ? code : error === null ? 0 : 1, stdout, stderr });
    });
    // A hook that never reads its input may exit before the write ends.
    child.stdin?.on('error', () => {});
    child.stdin?.end(stdin);
  });
}

/**
 * Reads one handler's output as Claude Code does: JSON on stdout (`hookSpecificOutput.additionalContext`,
 * `systemMessage` for the member, a Stop `decision: "block"` with its `reason`), plain stdout as context on SessionStart and UserPromptSubmit only, and on
 * Stop exit code 2 with stderr as the reason.
 * Used by: hookRun.
 * @see https://code.claude.com/docs/en/hooks
 */
function outputRead(event: HookEvent, output: { exitCode: number; stdout: string; stderr: string }): HookResult {
  const text = output.stdout.trim();
  if (event === 'Stop' && output.exitCode === 2) return { context: null, notice: null, stopAsk: output.stderr.trim() || null };
  if (output.exitCode !== 0 || text === '') return { context: null, notice: null, stopAsk: null };
  if (!text.startsWith('{')) {
    const plainCounts = event === 'SessionStart' || event === 'UserPromptSubmit';
    return { context: plainCounts ? text : null, notice: null, stopAsk: null };
  }

  const json = JSON.parse(text) as {
    decision?: string;
    reason?: string;
    systemMessage?: string;
    hookSpecificOutput?: { additionalContext?: string };
  };
  const added = json.hookSpecificOutput?.additionalContext ?? null;
  const notice = json.systemMessage ?? null;
  if (event !== 'Stop') return { context: added, notice, stopAsk: null };
  return { context: null, notice, stopAsk: json.decision === 'block' ? (json.reason ?? '') : added };
}

/**
 * Joins the texts several handlers gave, or null when none gave any.
 * Used by: hookRun.
 */
function textJoin(texts: (string | null)[]): string | null {
  const given = texts.filter((text): text is string => text !== null && text !== '');
  return given.length === 0 ? null : given.join('\n');
}
