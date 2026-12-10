import { captureContractRead } from './captureContractRead.ts';
import { connectorRead } from './connectorRead.ts';
import { hosts } from './constants.ts';
import { hookTextsRead } from './hookTextsRead.ts';
import { hookValues } from './hookValues.ts';
import type { Host, PlatformBuild } from './types.ts';

/** Every session start: a new one, a resumed one, after /clear and after compaction. */
const sessionStartMatcher = 'startup|resume|clear|compact';

/**
 * Builds one host's capture plugin hooks from the capture contract: one MCP-tool hook per part of a turn (the
 * member's message on UserPromptSubmit, the final answer on Stop), each calling the contract's capture tool on the
 * teamlib plugin's own server, so it uses the session's existing sign-in and no key. Each send names the agent tool;
 * the hooks have no tool version, working folder or time to pass, so the server fills in what it needs. A shell-form command hook prints the session-start notice. A member pauses capture by turning
 * this plugin off: its hooks then never run.
 * Used by: platformsBuild (flow 2, step 1; flows 5 and 10).
 * @see build/test/TESTING.md#flow-5-capture
 * @see https://code.claude.com/docs/en/hooks
 * @see https://developers.openai.com/codex/hooks
 */
export async function captureBuild(repoRoot: string, host: Host): Promise<PlatformBuild> {
  const { captureFolder, hookServer, rootVariable } = hosts[host];
  const contract = await captureContractRead(repoRoot);
  const connector = await connectorRead(repoRoot);
  const platform = contract.platforms[host];
  if (platform === undefined) throw new Error(`shared/capture.json: no "${host}" platform`);
  const texts = await hookTextsRead(repoRoot, await hookValues(repoRoot, host));

  const hooks: Record<string, unknown[]> = {
    SessionStart: [
      {
        matcher: sessionStartMatcher,
        hooks: [{ type: 'command', command: `cat "${rootVariable}/hooks/session-start.json"`, timeout: 5 }],
      },
    ],
  };
  for (const part of Object.values(platform.parts)) {
    const handler = { type: 'mcp_tool', server: hookServer, tool: contract.tool, input: { ...part.input, agentTool: platform.agentTool }, timeout: platform.timeoutSeconds };
    hooks[part.event] = [...(hooks[part.event] ?? []), { hooks: [handler] }];
  }

  const description = `Teamlib capture: sends each member message and the final answer to ${contract.tool} on the ${connector.server} server, word for word. Turn this plugin off to pause.`;
  const files = new Map<string, string>([
    [`${captureFolder}/hooks/hooks.json`, `${JSON.stringify({ description, hooks }, null, 2)}\n`],
    [`${captureFolder}/hooks/session-start.json`, `${JSON.stringify({ systemMessage: texts.captureNotice }, null, 2)}\n`],
  ]);
  return { generatedRoots: [`${captureFolder}/hooks`], files };
}
