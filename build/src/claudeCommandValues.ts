import type { TemplateValues } from './types.ts';

/**
 * The names of the commands as a member types them in Claude (skills of the `teamlib` plugin), for texts that point
 * the member at a command.
 * Used by: claudeBuild and claudeCaptureBuild.
 * @see build/test/TESTING.md#flow-9-setup-and-commands
 */
export function claudeCommandValues(): TemplateValues {
  const names = ['setup', 'search', 'status', 'help', 'pause', 'resume'];
  return Object.fromEntries(names.map((name) => [`command.${name}`, `/teamlib:${name}`]));
}
