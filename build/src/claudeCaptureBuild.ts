import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { captureContractRead } from './captureContractRead.ts';
import { captureFolder, captureGeneratedRoots, captureManifestPath, claudePluginName } from './constants.ts';
import { claudeHookValues } from './claudeHookValues.ts';
import { connectorRead } from './connectorRead.ts';
import { hookTextsRead } from './hookTextsRead.ts';
import type { PlatformBuild } from './types.ts';

/** Every session start: a new one, a resumed one, after /clear and after compaction. */
const sessionStartMatcher = 'startup|resume|clear|compact';

/**
 * Builds the capture plugin's hooks from the capture contract: one MCP-tool hook per part of a turn (the member's
 * message on UserPromptSubmit, the final answer on Stop), each calling the contract's capture tool on the teamlib
 * plugin's own server, so it uses the session's existing sign-in and no key. The client names the capture plugin's
 * version. A shell-form command hook prints the session-start notice. A member pauses capture by disabling this
 * plugin: its hooks then never run.
 * Used by: platformsBuild (flow 2, step 1; flow 5).
 * @see build/test/TESTING.md#flow-5-capture
 * @see https://code.claude.com/docs/en/hooks
 */
export async function claudeCaptureBuild(repoRoot: string): Promise<PlatformBuild> {
  const contract = await captureContractRead(repoRoot);
  const connector = await connectorRead(repoRoot);
  const { name, version } = JSON.parse(await readFile(join(repoRoot, captureManifestPath), 'utf8')) as { name: string; version: string };
  const claude = contract.platforms.claude;
  if (claude === undefined) throw new Error('shared/capture.json: no "claude" platform');
  const texts = await hookTextsRead(repoRoot, await claudeHookValues(repoRoot));

  const server = `plugin:${claudePluginName}:${connector.server}`;
  const client = `${claude.client} ${name}/${version}`;
  const hooks: Record<string, unknown[]> = {
    SessionStart: [
      {
        matcher: sessionStartMatcher,
        hooks: [{ type: 'command', command: 'cat "${CLAUDE_PLUGIN_ROOT}/hooks/session-start.json"', timeout: 5 }],
      },
    ],
  };
  for (const part of Object.values(claude.parts)) {
    const handler = { type: 'mcp_tool', server, tool: contract.tool, input: { ...part.input, client }, timeout: claude.timeoutSeconds };
    hooks[part.event] = [...(hooks[part.event] ?? []), { hooks: [handler] }];
  }

  const description = `Teamlib capture: sends each member message and the final answer to ${contract.tool} on the ${connector.server} server, word for word. Disable this plugin to pause.`;
  const files = new Map<string, string>([
    [`${captureFolder}/hooks/hooks.json`, `${JSON.stringify({ description, hooks }, null, 2)}\n`],
    [`${captureFolder}/hooks/session-start.json`, `${JSON.stringify({ systemMessage: texts.captureNotice }, null, 2)}\n`],
  ]);
  return { generatedRoots: captureGeneratedRoots.map((root) => `${captureFolder}/${root}`), files };
}
