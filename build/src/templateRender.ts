import type { TemplateValues } from './types.ts';

/** A placeholder in a shared text: `{{connector.url}}`, `{{fragment.connect}}`. */
const placeholderPattern = /\{\{([A-Za-z0-9_.]+)\}\}/g;

/**
 * Fills the `{{name}}` placeholders of a shared text with a platform's values. A placeholder without a value is an
 * error, so a typo in `shared/` fails the build instead of reaching members as literal braces.
 * Used by: the platform builds (flow 2, step 1).
 * @see build/test/TESTING.md#flow-2-build-check
 */
export function templateRender(text: string, values: TemplateValues, source: string): string {
  return text.replace(placeholderPattern, (_match, name: string) => {
    const value = values[name];
    if (value === undefined) throw new Error(`${source}: no value for the placeholder {{${name}}}`);
    return value;
  });
}
