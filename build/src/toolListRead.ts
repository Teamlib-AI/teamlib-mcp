import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { toolListPath } from './constants.ts';
import type { ToolList } from './types.ts';

/**
 * Reads which tools Teamlib lists and the find tool and two runners that reach the hidden rest.
 * Used by: toolNamesCheck and hookValues (flows 3 and 6).
 * @see build/test/TESTING.md#flow-3-tool-names
 */
export async function toolListRead(repoRoot: string): Promise<ToolList> {
  return JSON.parse(await readFile(join(repoRoot, toolListPath), 'utf8')) as ToolList;
}
