import { execFile, spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { promisify } from 'node:util';

import { buildRoot, captureContractPath, capturePluginName } from './constants.ts';
import { fakeModelStart } from './fakeModelStart.ts';
import { jsonRead } from './jsonRead.ts';
import { repoCopy } from './repoCopy.ts';
import { teamlibStandInStart } from './teamlibStandInStart.ts';
import type { CaptureContract, StandInCall } from './types.ts';

/** One step of a played session: the member sends a message, or pauses capture as `/teamlib:pause` does. */
export type SessionStep = { message: string } | { pause: true };

/** What a played session left: the calls the Teamlib stand-in got and the answers the member saw. */
export interface SessionPlayed {
  calls: StandInCall[];
  answers: string[];
}

/** The fixed answer of the fake model; the capture spec expects it word for word. */
export const fakeAnswer = 'The deploy script runs on Tuesdays at 09:00.';

/** How long one turn may take: the slowest CI runner starts Claude Code, its plugins and both hooks. */
const turnTimeoutMs = 90_000;

/** After the last turn, time for a Stop hook still in flight to reach the stand-in. */
const settleMs = 3_000;

/**
 * Plays a headless Claude Code session with this repo's plugins installed, the way a member would, at no cost: the
 * pinned CLI, a throwaway config folder, a local fake model (fakeModelStart), and a local Teamlib stand-in
 * (teamlibStandInStart) in place of the `teamlib` server of a copy of this repo. It installs teamlib and
 * teamlib-capture from the copy's marketplace, sends each message and waits for its answer; a pause step disables
 * teamlib-capture with the CLI and reloads plugins, as the pause command tells the member to. With `teamlibUp`
 * false the stand-in is stopped before the session, so Teamlib is unreachable.
 * Used by: the capture spec.
 * @see build/test/TESTING.md#flow-5-capture
 */
export async function sessionPlay(steps: SessionStep[], teamlibUp = true): Promise<SessionPlayed> {
  const contract = await jsonRead<CaptureContract>(captureContractPath);
  const model = await fakeModelStart(fakeAnswer);
  const standIn = await teamlibStandInStart([contract.tool]);
  if (!teamlibUp) await standIn.stop();
  const copyRoot = await repoCopy();
  const configDir = await mkdtemp(join(tmpdir(), 'teamlib-mcp-session-'));
  const env = sessionEnv(configDir, model.baseUrl);

  try {
    await writeFile(join(copyRoot, 'platforms/claude/.mcp.json'), JSON.stringify({ teamlib: { type: 'http', url: standIn.url } }));
    await cliRun(['plugin', 'marketplace', 'add', copyRoot], env);
    await cliRun(['plugin', 'install', 'teamlib@teamlib'], env);
    await cliRun(['plugin', 'install', `${capturePluginName}@teamlib`], env);
    const answers = await stepsPlay(steps, env, configDir);
    await new Promise((resolve) => setTimeout(resolve, settleMs));
    return { calls: standIn.calls, answers };
  } finally {
    if (teamlibUp) await standIn.stop();
    await model.stop();
    await rm(copyRoot, { recursive: true, force: true });
    await rm(configDir, { recursive: true, force: true });
  }
}

/**
 * The environment of every CLI call: the throwaway config folder, the fake model and a placeholder key it accepts,
 * and no telemetry or other traffic that would leave the machine. The machine's own sign-in is left out.
 * Used by: sessionPlay.
 */
function sessionEnv(configDir: string, modelUrl: string): NodeJS.ProcessEnv {
  const { ANTHROPIC_AUTH_TOKEN: _token, CLAUDE_CODE_OAUTH_TOKEN: _oauth, ...rest } = process.env;
  return {
    ...rest,
    CLAUDE_CONFIG_DIR: configDir,
    ANTHROPIC_BASE_URL: modelUrl,
    ANTHROPIC_API_KEY: 'placeholder-for-the-fake-model',
    DISABLE_TELEMETRY: '1',
    DISABLE_AUTOUPDATER: '1',
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
  };
}

/**
 * Runs one `claude` command of the pinned CLI and fails with its output when it fails.
 * Used by: sessionPlay and stepsPlay.
 */
async function cliRun(args: string[], env: NodeJS.ProcessEnv): Promise<void> {
  const claude = join(buildRoot, 'node_modules', '.bin', 'claude');
  await promisify(execFile)(claude, args, { env, timeout: turnTimeoutMs });
}

/**
 * Runs one headless session that reads its messages as stream-json, plays the steps in order and returns the
 * answers. Each message waits for its `result` line; a pause step runs the CLI's plugin disable, then sends
 * `/reload-plugins` and waits for it the same way.
 * Used by: sessionPlay.
 */
async function stepsPlay(steps: SessionStep[], env: NodeJS.ProcessEnv, workDir: string): Promise<string[]> {
  const claude = join(buildRoot, 'node_modules', '.bin', 'claude');
  const args = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--model', 'claude-haiku-4-5', '--no-session-persistence'];
  const child = spawn(claude, args, { env, cwd: workDir, stdio: ['pipe', 'pipe', 'pipe'] });
  const answers: string[] = [];
  const waiters: (() => void)[] = [];
  createInterface({ input: child.stdout }).on('line', (line) => {
    const event = JSON.parse(line) as { type?: string; result?: string };
    if (event.type !== 'result') return;
    answers.push(event.result ?? '');
    waiters.shift()?.();
  });
  const send = (text: string): Promise<void> =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`No answer within ${turnTimeoutMs} ms to: ${text}`)), turnTimeoutMs);
      waiters.push(() => {
        clearTimeout(timer);
        resolve();
      });
      child.stdin.write(`${JSON.stringify({ type: 'user', message: { role: 'user', content: text } })}\n`);
    });

  try {
    for (const step of steps) {
      if ('message' in step) {
        await send(step.message);
        continue;
      }
      await cliRun(['plugin', 'disable', `${capturePluginName}@teamlib`], env);
      await send('/reload-plugins');
      answers.pop();
    }
  } finally {
    child.stdin.end();
    child.kill();
  }
  return answers;
}
