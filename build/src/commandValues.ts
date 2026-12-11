import { hosts } from './constants.ts';
import type { Host, TemplateValues } from './types.ts';

/** The member's commands: skills of the `teamlib` plugin that run only when the member asks. */
const commandNames = ['setup', 'search', 'status', 'help'];

/**
 * The commands as a member types them on one host (`/teamlib:status` in Claude, `$teamlib:status` in Codex), for
 * texts that point the member at a command, and the lines that remove Teamlib and the retired capture plugin.
 * Used by: hookValues and pluginBuild.
 * @see build/test/TESTING.md#flow-9-setup-and-commands
 */
export function commandValues(host: Host): TemplateValues {
  return {
    ...Object.fromEntries(commandNames.map((name) => [`command.${name}`, `${hosts[host].commandPrefix}${name}`])),
    'command.remove': hosts[host].pluginRemove,
    'command.legacyCaptureRemove': hosts[host].legacyCaptureRemove,
  };
}
