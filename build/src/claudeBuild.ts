import { claudeHooksBuild } from './claudeHooksBuild.ts';
import { claudeFolder, claudeGeneratedRoots, claudeToolPrefix } from './constants.ts';
import { connectorRead } from './connectorRead.ts';
import { skillsBuild } from './skillsBuild.ts';
import type { PlatformBuild, TemplateValues } from './types.ts';

/**
 * Builds the generated part of the Claude plugin from `shared/`: the MCP config with the one remote server, and
 * every skill. Claude namespaces skills under the plugin (`teamlib:setup`), so skills keep their short names. The
 * manifest, README and CHANGELOG are Claude-only and written by hand.
 * Used by: buildCheck and buildWrite (flow 2, step 1).
 * @see build/test/TESTING.md#flow-2-build-check
 * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#2-repo-layout
 */
export async function claudeBuild(repoRoot: string): Promise<PlatformBuild> {
  const connector = await connectorRead(repoRoot);
  const values: TemplateValues = {
    'connector.server': connector.server,
    'connector.url': connector.url,
    'connector.displayName': connector.displayName,
    'connector.description': connector.description,
    'connector.privacy': connector.privacy,
    toolPrefix: claudeToolPrefix,
    'skill.setup': 'setup',
  };
  // Type http with a fixed URL and no headers: Claude then signs the member in with the server's OAuth.
  const mcpConfig = { [connector.server]: { type: 'http', url: connector.url } };

  const files = new Map<string, string>([[`${claudeFolder}/.mcp.json`, `${JSON.stringify(mcpConfig, null, 2)}\n`]]);
  for (const [path, content] of await skillsBuild(repoRoot, 'claude', values)) {
    files.set(`${claudeFolder}/skills/${path}`, content);
  }
  for (const [path, content] of await claudeHooksBuild(repoRoot)) files.set(path, content);
  return { generatedRoots: claudeGeneratedRoots.map((root) => `${claudeFolder}/${root}`), files };
}
