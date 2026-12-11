import { connectorRead } from './connectorRead.ts';
import { hosts } from './constants.ts';
import { hooksBuild } from './hooksBuild.ts';
import { mcpConfig } from './mcpConfig.ts';
import { skillsBuild } from './skillsBuild.ts';
import { skillValues } from './skillValues.ts';
import type { Host, PlatformBuild } from './types.ts';

/**
 * Builds the generated part of one host's teamlib plugin from `shared/`: the MCP config, every skill and the
 * plugin's own hooks. Hosts namespace skills under the plugin (`teamlib:setup`), so skills keep their short names.
 * In Codex a command skill (one marked `disable-model-invocation` for Claude) also gets `agents/openai.yaml` with
 * `allow_implicit_invocation: false`, so Codex never invokes it on its own. Manifest, README and CHANGELOG are
 * written by hand.
 * Used by: platformsBuild (flow 2, step 1; flow 10).
 * @see build/test/TESTING.md#flow-2-build-check
 * @see https://developers.openai.com/codex/skills
 */
export async function pluginBuild(repoRoot: string, host: Host): Promise<PlatformBuild> {
  const { folder, generatedRoots } = hosts[host];
  const connector = await connectorRead(repoRoot);
  const files = new Map<string, string>([[`${folder}/.mcp.json`, mcpConfig(host, connector.server, connector.url, connector.pluginHeaders)]]);
  for (const [path, content] of await skillsBuild(repoRoot, host, await skillValues(repoRoot, host))) {
    files.set(`${folder}/skills/${path}`, content);
    if (host === 'codex' && /^disable-model-invocation: true$/m.test(content)) {
      files.set(`${folder}/skills/${path.replace(/SKILL\.md$/, 'agents/openai.yaml')}`, 'policy:\n  allow_implicit_invocation: false\n');
    }
  }
  for (const [path, content] of await hooksBuild(repoRoot, host)) files.set(path, content);
  return { generatedRoots: generatedRoots.map((root) => `${folder}/${root}`), files };
}
