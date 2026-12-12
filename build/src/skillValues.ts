import { connectorRead } from './connectorRead.ts';
import { hiddenToolsList } from './hiddenToolsList.ts';
import { hookValues } from './hookValues.ts';
import { toolListRead } from './toolListRead.ts';
import { toolMirrorRead } from './toolMirrorRead.ts';
import type { Host, TemplateValues } from './types.ts';

/**
 * The values every skill of one host is filled with: the connector, the tool prefix, the commands and contract
 * tools, each served tool's when-to-call sentence (`{{when.<tool>}}`) and the list of hidden tools with their
 * runners and arguments (`{{tools.hiddenList}}`). `pluginConnection` is false for a package that connects without
 * the plugin's client header (the Codex directory, the generic skills): its list leaves out the capture tools.
 * Used by: pluginBuild, codexDirectoryBuild and genericBuild.
 * @see build/test/TESTING.md#flow-2-build-check
 */
export async function skillValues(repoRoot: string, host: Host, pluginConnection = true): Promise<TemplateValues> {
  const connector = await connectorRead(repoRoot);
  const mirror = await toolMirrorRead(repoRoot);
  const served = mirror.filter((tool) => tool.description !== undefined);
  return {
    'connector.server': connector.server,
    'connector.url': connector.url,
    'connector.displayName': connector.displayName,
    'connector.description': connector.description,
    'connector.privacy': connector.privacy,
    'skill.setup': 'setup',
    // A plugin, with slash commands; the chat-app skills (genericBuild) set it to no.
    plugin: 'yes',
    // Capture, checkpoints and the capture tools: only a connection with the plugin's client header is served them.
    capture: pluginConnection ? 'yes' : 'no',
    ...(await hookValues(repoRoot, host)),
    ...Object.fromEntries(served.map((tool) => [`when.${tool.name}`, tool.when])),
    'tools.hiddenList': hiddenToolsList(mirror, await toolListRead(repoRoot), pluginConnection),
  };
}
