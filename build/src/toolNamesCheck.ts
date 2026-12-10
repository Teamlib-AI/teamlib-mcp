import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { captureContractRead } from './captureContractRead.ts';
import { pluginTargetPhase, toolPhases, toolTextRoots } from './constants.ts';
import { filesList } from './filesList.ts';
import { toolMirrorRead } from './toolMirrorRead.ts';
import { toolNamesFind } from './toolNamesFind.ts';
import type { ToolNameProblem } from './types.ts';

/**
 * Checks every Markdown text in `shared/` and `platforms/` against the mirrored canonical list: a named tool must be
 * in the list (else `unknown`, such as an old `memory_item_*` name) and ship no later than the phase the plugin
 * targets (else `phase-not-reached`, such as `write_entries` while the plugin targets Next). Returns the problems,
 * sorted by file and tool; empty means every text names only tools the plugin can call. The tools of the capture
 * contract (shared/capture.json) count as reached before the server serves them: the contract is where they are named.
 * Used by: CI on every PR, through `pnpm test` (flow 3, steps 2 and 3).
 * @see build/test/TESTING.md#flow-3-tool-names
 * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#5-versioning-and-release-per-platform
 */
export async function toolNamesCheck(repoRoot: string): Promise<ToolNameProblem[]> {
  const phaseOf = new Map((await toolMirrorRead(repoRoot)).map((tool) => [tool.name, tool.phase]));
  const contract = await captureContractRead(repoRoot);
  for (const name of [contract.tool, ...Object.values(contract.tools)]) if (!phaseOf.has(name)) phaseOf.set(name, 'served');
  const targetRank = toolPhases.indexOf(pluginTargetPhase);
  const texts = (await Promise.all(toolTextRoots.map((root) => filesList(repoRoot, root)))).flat();

  const problems: ToolNameProblem[] = [];
  for (const file of texts.filter((path) => path.endsWith('.md'))) {
    for (const tool of toolNamesFind(await readFile(join(repoRoot, file), 'utf8'))) {
      const phase = phaseOf.get(tool);
      if (phase === undefined) problems.push({ file, tool, problem: 'unknown' });
      else if (toolPhases.indexOf(phase) > targetRank) problems.push({ file, tool, problem: 'phase-not-reached' });
    }
  }
  return problems.toSorted((a, b) => a.file.localeCompare(b.file) || a.tool.localeCompare(b.tool));
}
