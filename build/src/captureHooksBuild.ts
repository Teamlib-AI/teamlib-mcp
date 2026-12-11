import { captureContractRead } from './captureContractRead.ts';
import { hosts } from './constants.ts';
import type { Host } from './types.ts';

/**
 * Builds one host's capture hooks from the capture contract: one MCP-tool hook per part of a turn (the member's
 * message on UserPromptSubmit, the final answer on Stop), each calling the contract's capture tool on the plugin's
 * own server, so it uses the session's existing sign-in and no key. Each send names the agent tool; the hooks have no
 * tool version or time to pass, so the server fills in what it needs. The hooks live in the `teamlib` plugin, so
 * capture runs from the install on and stops only when the plugin is removed (TMLIB-146: one plugin, no pause).
 * Returns the hook groups by event, for hooksBuild to add to the plugin's hooks file.
 * Used by: hooksBuild (flow 2, step 1; flows 5 and 10).
 * @see build/test/TESTING.md#flow-5-capture
 * @see https://code.claude.com/docs/en/hooks
 * @see https://developers.openai.com/codex/hooks
 */
export async function captureHooksBuild(repoRoot: string, host: Host): Promise<Record<string, unknown[]>> {
  const contract = await captureContractRead(repoRoot);
  const platform = contract.platforms[host];
  if (platform === undefined) throw new Error(`shared/capture.json: no "${host}" platform`);
  const hooks: Record<string, unknown[]> = {};
  for (const part of Object.values(platform.parts)) {
    const handler = { type: 'mcp_tool', server: hosts[host].hookServer, tool: contract.tool, input: { ...part.input, agentTool: platform.agentTool }, timeout: platform.timeoutSeconds };
    hooks[part.event] = [...(hooks[part.event] ?? []), { hooks: [handler] }];
  }
  return hooks;
}
