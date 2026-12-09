import { connectorRead } from './connectorRead.ts';
import { capturePluginName } from './constants.ts';
import { hookValues } from './hookValues.ts';
import { toolMirrorRead } from './toolMirrorRead.ts';
import type { Host, TemplateValues } from './types.ts';

/**
 * The values every skill of one host is filled with: the connector, the tool prefix, the capture plugin's name, the
 * commands and contract tools, and each served tool's when-to-call sentence (`{{when.<tool>}}`).
 * Used by: pluginBuild, codexDirectoryBuild and genericBuild.
 * @see build/test/TESTING.md#flow-2-build-check
 */
export async function skillValues(repoRoot: string, host: Host): Promise<TemplateValues> {
  const connector = await connectorRead(repoRoot);
  const served = (await toolMirrorRead(repoRoot)).filter((tool) => tool.description !== undefined);
  return {
    'connector.server': connector.server,
    'connector.url': connector.url,
    'connector.displayName': connector.displayName,
    'connector.description': connector.description,
    'connector.privacy': connector.privacy,
    'skill.setup': 'setup',
    capturePlugin: capturePluginName,
    ...(await hookValues(repoRoot, host)),
    ...Object.fromEntries(served.map((tool) => [`when.${tool.name}`, tool.when])),
  };
}
