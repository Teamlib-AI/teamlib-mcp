import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { captureContractRead } from './captureContractRead.ts';
import { pluginTargetPhase, toolPhases, toolTextRoots } from './constants.ts';
import { filesList } from './filesList.ts';
import { toolListRead } from './toolListRead.ts';
import { toolMirrorRead } from './toolMirrorRead.ts';
import { toolNamesFind } from './toolNamesFind.ts';
import type { ToolNameProblem } from './types.ts';

/**
 * Checks every Markdown text in `shared/` and `platforms/` against the mirrored canonical list: a named tool must be
 * in the list (else `unknown`, such as an old `memory_item_*` name) and be served or ship no later than the phase the
 * plugin targets (else `phase-not-reached`, such as `write_entries` while the plugin targets Next). Returns the problems,
 * sorted by file and tool; empty means every text names only tools the plugin can call. The tools of the capture
 * contract (shared/capture.json) and the find, run and hidden tools of shared/toolList.json count as reached before
 * the server serves them: those files are where they are named. A tool Teamlib does not list (only `loaded` is
 * listed) is not in the agent's tool list, so a text the agent reads that names one must also name its runner:
 * the read runner for a tool the server marks read only, the write runner for any other served tool, either one for
 * a tool not served yet (else `hidden-without-run`).
 * Used by: CI on every PR, through `pnpm test` (flow 3, steps 2 and 3).
 * @see build/test/TESTING.md#flow-3-tool-names
 * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#5-versioning-and-release-per-platform
 */
export async function toolNamesCheck(repoRoot: string): Promise<ToolNameProblem[]> {
  // A tool the server serves (the mirror has its description) is reached whatever phase the plan gives it.
  const mirror = await toolMirrorRead(repoRoot);
  const phaseOf = new Map(mirror.map((tool) => [tool.name, tool.description === undefined ? tool.phase : 'served']));
  const readOnly = new Map(mirror.filter((tool) => tool.description !== undefined).map((tool) => [tool.name, tool.annotations?.readOnlyHint === true]));
  const contract = await captureContractRead(repoRoot);
  const toolList = await toolListRead(repoRoot);
  const listed = toolList.loaded;
  for (const name of [contract.tool, ...Object.values(contract.tools), ...toolList.loaded, ...Object.keys(toolList.hidden)]) if (!phaseOf.has(name)) phaseOf.set(name, 'served');
  const targetRank = toolPhases.indexOf(pluginTargetPhase);
  const texts = (await Promise.all(toolTextRoots.map((root) => filesList(repoRoot, root)))).flat();

  const problems: ToolNameProblem[] = [];
  for (const file of texts.filter((path) => path.endsWith('.md'))) {
    const tools = toolNamesFind(await readFile(join(repoRoot, file), 'utf8'));
    // The runners a hidden tool may be named with: its own, or either while the server does not serve it.
    const runners = (tool: string): string[] =>
      readOnly.has(tool) ? [readOnly.get(tool) === true ? toolList.runRead : toolList.runWrite] : [toolList.runRead, toolList.runWrite];
    const runNamed = (tool: string): boolean => !agentReads(file) || runners(tool).some((runner) => tools.includes(runner));
    for (const tool of tools) {
      const phase = phaseOf.get(tool);
      if (phase === undefined) problems.push({ file, tool, problem: 'unknown' });
      else if (toolPhases.indexOf(phase) > targetRank) problems.push({ file, tool, problem: 'phase-not-reached' });
      else if (!listed.includes(tool) && !runNamed(tool)) problems.push({ file, tool, problem: 'hidden-without-run' });
    }
  }
  return problems.toSorted((a, b) => a.file.localeCompare(b.file) || a.tool.localeCompare(b.tool));
}

/**
 * Whether the agent reads this text as instructions: a built skill. Sources in `shared/`
 * hold the runners as placeholders, and eval graders and READMEs name tools for people.
 * Used by: toolNamesCheck.
 */
function agentReads(file: string): boolean {
  return file.startsWith('platforms/') && /\/skills\/.+\/SKILL\.md$/.test(file);
}
