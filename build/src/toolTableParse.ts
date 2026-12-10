import type { CanonicalTool, ToolPhase } from './types.ts';

/** A table row of the canonical list: name in a code span, then phase, R/W, route and the when-to-call sentence. */
const rowPattern = /^\|\s*`([a-z][a-z0-9_]*)`\s*\|([^|]*)\|[^|]*\|[^|]*\|([^|]*)\|\s*$/;

/** The phase a row's phase cell starts with; a row in no phase (parked) is skipped. */
const phaseStarts: [string, ToolPhase][] = [
  ['MVP', 'mvp'],
  ['Next', 'next'],
  ['Later', 'later'],
];

/**
 * Reads the canonical tool list out of the API surface plan's Markdown: every row of the table under the given
 * heading, up to the next heading. Each tool keeps its name, its phase and the when-to-call sentence its description
 * starts with. Parked rows, which have no tool name yet, are left out.
 * Used by: the sync step (flow 3, the arrow into step 1).
 * @see build/test/TESTING.md#flow-3-tool-names
 * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#21-where-the-tool-list-comes-from
 */
export function toolTableParse(markdown: string, heading: string): CanonicalTool[] {
  const lines = markdown.split('\n');
  const start = lines.findIndex((line) => line.trim() === heading);
  if (start === -1) throw new Error(`The tool list heading "${heading}" is not in the plan`);

  const tools: CanonicalTool[] = [];
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('#')) break;
    const [, name, phaseCell, whenCell] = rowPattern.exec(line.trim()) ?? [];
    const phase = phaseStarts.find(([word]) => phaseCell?.trim().startsWith(word))?.[1];
    if (name === undefined || phase === undefined || whenCell === undefined) continue;
    tools.push({ name, phase, when: whenCell.trim().replace(/^"|"$/g, '') });
  }
  if (tools.length === 0) throw new Error(`No tools found under "${heading}"`);
  return tools;
}
