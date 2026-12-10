import { hosts } from './constants.ts';

/** A fenced code block: commands and examples, not prose that names a tool. */
const fencePattern = /^```[\s\S]*?^```/gm;

/** A build placeholder such as `{{toolPrefix}}`, which the build fills in. */
const placeholderPattern = /\{\{[A-Za-z0-9_.]+\}\}/g;

/** An inline code span. */
const codeSpanPattern = /`([^`\n]+)`/g;

/** A tool name: snake_case with at least one underscore, as every canonical tool name is. */
const snakeCasePattern = /^[a-z][a-z0-9]*(_[a-z0-9]+)+$/;

/** A full tool name of any host anywhere in the text, such as `mcp__plugin_teamlib_teamlib__write_entry`. */
const prefixedPattern = new RegExp(`(?:${Object.values(hosts).map((host) => host.toolPrefix).join('|')})([a-z][a-z0-9_]*)`, 'g');

/**
 * Finds the tools a text names, by the rule in TESTING.md open question 1: an inline code span in snake_case (the
 * build's placeholders removed first, so `{{toolPrefix}}read_entry` counts as `read_entry`), and anything after
 * Claude's `mcp__plugin_teamlib_teamlib__` prefix. Fenced code blocks don't count as code spans. Returns each name
 * once, in order of first use.
 * Used by: toolNamesCheck (flow 3, step 2).
 * @see build/test/TESTING.md#flow-3-tool-names
 */
export function toolNamesFind(text: string): string[] {
  const names = new Set<string>();
  const prose = text.replace(fencePattern, '').replace(placeholderPattern, '');

  for (const [, span] of prose.matchAll(codeSpanPattern)) {
    if (span !== undefined && snakeCasePattern.test(span)) names.add(span);
  }
  for (const [, tool] of text.matchAll(prefixedPattern)) if (tool !== undefined) names.add(tool);
  return [...names];
}
