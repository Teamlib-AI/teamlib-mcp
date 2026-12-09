import { captureContractRead } from './captureContractRead.ts';
import { claudeCommandValues } from './claudeCommandValues.ts';
import { claudeToolPrefix } from './constants.ts';
import type { TemplateValues } from './types.ts';

/**
 * The values Claude's hook texts are filled with: the commands, the capture contract's tools, the tool prefix, the
 * librarian skill's name, and the shell variables the hook scripts set at run time.
 * Used by: claudeHooksBuild and claudeCaptureBuild (flows 5 to 7).
 * @see build/test/TESTING.md#phase-2-behaviour
 */
export async function claudeHookValues(repoRoot: string): Promise<TemplateValues> {
  const contract = await captureContractRead(repoRoot);
  return {
    ...claudeCommandValues(),
    ...Object.fromEntries(Object.entries(contract.tools).map(([key, name]) => [`tools.${key}`, name])),
    toolPrefix: claudeToolPrefix,
    'skill.librarian': 'teamlib:librarian',
    'runtime.session': '$session',
    'runtime.interval': '$interval',
    'runtime.count': '$count',
  };
}
