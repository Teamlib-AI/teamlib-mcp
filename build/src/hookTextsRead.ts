import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { hookTextsPath } from './constants.ts';
import { templateRender } from './templateRender.ts';
import type { TemplateValues } from './types.ts';

/**
 * Reads the shared hook texts and fills their placeholders with one platform's values, so each text is written once
 * for every platform that runs hooks. The `about` note is left out.
 * Used by: the Claude builds (flows 5 to 7).
 * @see build/test/TESTING.md#phase-2-behaviour
 */
export async function hookTextsRead(repoRoot: string, values: TemplateValues): Promise<Record<string, string>> {
  const { about: _about, ...texts } = JSON.parse(await readFile(join(repoRoot, hookTextsPath), 'utf8')) as Record<string, string>;
  return Object.fromEntries(Object.entries(texts).map(([key, text]) => [key, templateRender(text, values, `${hookTextsPath} ${key}`)]));
}
