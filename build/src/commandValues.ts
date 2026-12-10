import { hosts } from './constants.ts';
import type { Host, TemplateValues } from './types.ts';

/** The member's commands: skills of the `teamlib` plugin that run only when the member asks. */
const commandNames = ['setup', 'search', 'status', 'help', 'pause', 'resume'];

/**
 * The commands as a member types them on one host (`/teamlib:pause` in Claude, `$teamlib:pause` in Codex), for texts
 * that point the member at a command.
 * Used by: hookValues and pluginBuild.
 * @see build/test/TESTING.md#flow-9-setup-and-commands
 */
export function commandValues(host: Host): TemplateValues {
  return {
    ...Object.fromEntries(commandNames.map((name) => [`command.${name}`, `${hosts[host].commandPrefix}${name}`])),
    'command.captureRemove': hosts[host].captureRemove,
  };
}
