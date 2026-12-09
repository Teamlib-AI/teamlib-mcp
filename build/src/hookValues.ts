import { captureContractRead } from './captureContractRead.ts';
import { commandValues } from './commandValues.ts';
import { hosts } from './constants.ts';
import type { Host, TemplateValues } from './types.ts';

/**
 * The values one host's hook texts and skills are filled with: the commands, the capture contract's tools, the tool
 * prefix, the agent tool's name in Teamlib, the librarian skill's name, where the checkpoint is switched, and the shell variables the hook scripts set
 * at run time.
 * Used by: hooksBuild, captureBuild and pluginBuild (flows 5 to 7, 10).
 * @see build/test/TESTING.md#phase-2-behaviour
 */
export async function hookValues(repoRoot: string, host: Host): Promise<TemplateValues> {
  const contract = await captureContractRead(repoRoot);
  return {
    ...commandValues(host),
    ...Object.fromEntries(Object.entries(contract.tools).map(([key, name]) => [`tools.${key}`, name])),
    toolPrefix: hosts[host].toolPrefix,
    'agent.tool': contract.platforms[host]?.agentTool ?? 'other',
    'skill.librarian': 'teamlib:librarian',
    'switch.checkpoint': hosts[host].checkpointSwitch,
    'runtime.session': '$session',
    'runtime.interval': '$interval',
    'runtime.count': '$count',
  };
}
