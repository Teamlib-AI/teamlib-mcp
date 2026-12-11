import { captureContractRead } from './captureContractRead.ts';
import { commandValues } from './commandValues.ts';
import { hosts } from './constants.ts';
import { toolListRead } from './toolListRead.ts';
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
  const toolList = await toolListRead(repoRoot);
  return {
    ...commandValues(host),
    ...Object.fromEntries(Object.entries(contract.tools).map(([key, name]) => [`tools.${key}`, name])),
    'tools.find': toolList.find,
    'tools.runRead': toolList.runRead,
    'tools.runWrite': toolList.runWrite,
    'tools.facts': toolList.facts,
    'note.hiddenTools': `Call a Teamlib tool named here directly when it is in your tool list. Teamlib keeps the rest hidden (it lists only its everyday tools, such as \`search\`, \`read_entry\` and \`write_entry\`): run a hidden one with its \`name\` and \`arguments\` through \`${toolList.runRead}\` when it only reads or \`${toolList.runWrite}\` when it changes data (the working-with-entries skill lists each hidden tool with its arguments and runner), and ask \`${toolList.find}\` in plain words for its inputs or for a tool not named here; its answer names the runner as \`runWith\`. If neither the tool nor its runner is in your tool list, or the runner does not know the tool, Teamlib does not offer it here yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.`,
    toolPrefix: hosts[host].toolPrefix,
    'agent.tool': contract.platforms[host]?.agentTool ?? 'other',
    'skill.librarian': 'teamlib:librarian',
    'switch.checkpoint': hosts[host].checkpointSwitch,
    'connector.signIn': hosts[host].signIn,
    'connector.other': hosts[host].otherTeamlib,
    'note.otherTools':
      "If Teamlib's tools named here are missing, or answer that they are not signed in, use whichever Teamlib tools are " +
      `present instead, such as ${hosts[host].otherTeamlib}, under their real names and with the inputs they list. If ` +
      'no Teamlib tools are present at all, tell the member in one line that Teamlib needs its one-time sign-in ' +
      `(${hosts[host].signIn}), and do nothing else for Teamlib.`,
    'runtime.session': '$session',
    'runtime.interval': '$interval',
    'runtime.count': '$count',
  };
}
