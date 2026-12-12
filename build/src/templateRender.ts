import type { TemplateValues } from './types.ts';

/** A placeholder in a shared text: `{{connector.url}}`, `{{fragment.connect}}`. */
const placeholderPattern = /\{\{([A-Za-z0-9_.]+)\}\}/g;

/** A section on lines of its own: `{{#capture}}`, the lines, `{{/capture}}`, each marker alone on its line. */
const blockSectionPattern = /^\{\{([#^])([A-Za-z0-9_.]+)\}\}\n([\s\S]*?)^\{\{\/\2\}\}\n/gm;

/** A section inside a line: `decisions{{#capture}}, rules{{/capture}}`. */
const inlineSectionPattern = /\{\{([#^])([A-Za-z0-9_.]+)\}\}([\s\S]*?)\{\{\/\2\}\}/g;

/**
 * Fills the `{{name}}` placeholders of a shared text with a platform's values. A placeholder without a value is an
 * error, so a typo in `shared/` fails the build instead of reaching members as literal braces. Sections come
 * first: `{{#name}}...{{/name}}` keeps its text where the value is `yes`, `{{^name}}...{{/name}}` where it is `no`,
 * so one shared text serves every package: `capture` (the Claude and Codex plugins, whose hooks capture) and `plugin`
 * (a plugin, not the chat-app skills). A section on lines of its own goes with its lines, a section may hold
 * another, and any other value than `yes` or `no` is an error.
 * Used by: the platform builds (flow 2, step 1).
 * @see build/test/TESTING.md#flow-2-build-check
 */
export function templateRender(text: string, values: TemplateValues, source: string): string {
  const section = (_match: string, kind: string, name: string, body: string): string => {
    const value = values[name];
    if (value !== 'yes' && value !== 'no') throw new Error(`${source}: the section {{${kind}${name}}} needs the value yes or no`);
    return (value === 'yes') === (kind === '#') ? body : '';
  };
  // Again until nothing changes, so a section inside another one is read too; whole lines first.
  let rendered = text;
  for (const pattern of [blockSectionPattern, inlineSectionPattern]) {
    for (let before = ''; before !== rendered; ) [before, rendered] = [rendered, rendered.replace(pattern, section)];
  }
  return rendered.replace(placeholderPattern, (_match, name: string) => {
      const value = values[name];
      if (value === undefined) throw new Error(`${source}: no value for the placeholder {{${name}}}`);
      return value;
    });
}
