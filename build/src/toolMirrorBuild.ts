import type { CanonicalTool, ServedToolList } from './types.ts';

/** A description's first sentence: up to the first full stop, question or exclamation mark that ends a sentence. */
const firstSentencePattern = /^[\s\S]*?[.!?](?=\s|$)/;

/**
 * Joins the API surface plan's canonical list with what teamlib main's MCP server serves. Every canonical tool keeps
 * its name and phase; a served one also takes the server's fields as served (title, description, schemas,
 * annotations) and its when-to-call sentence from the description's first sentence, so skills can quote the words
 * the agent reads in `tools/list`. A served tool the plan does not name follows, in the server's order, with the
 * phase `served`: the server is the truth for what is live, the plan only for what is still to come.
 * Used by: the sync step (flow 3, the arrow into step 1; variation C).
 * @see build/test/TESTING.md#flow-3-tool-names
 * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#21-where-the-tool-list-comes-from
 */
export function toolMirrorBuild(canonical: CanonicalTool[], served: ServedToolList): CanonicalTool[] {
  const canonicalNames = new Set(canonical.map((tool) => tool.name));
  const servedByName = new Map(served.tools.map((tool) => [tool.name, tool]));
  const unplanned: CanonicalTool[] = served.tools
    .filter((tool) => !canonicalNames.has(tool.name))
    .map((tool) => ({ name: tool.name, phase: 'served', when: '' }));

  return [...canonical, ...unplanned].map((tool) => {
    const live = servedByName.get(tool.name);
    if (live === undefined) return tool;
    const when = firstSentencePattern.exec(live.description)?.[0] ?? live.description;
    // Phase and when after the name, then the served fields in the server's order; a served tool has neither.
    const { name, ...fields } = live;
    return { name, phase: tool.phase, when: when.trim(), ...fields };
  });
}
