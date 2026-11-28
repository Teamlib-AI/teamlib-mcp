import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { repoRoot } from './constants.ts';

/**
 * Reads a committed JSON file by repo-relative path, as Claude reads it from a clone of the repo.
 * Fails with ENOENT while the file is not built yet.
 * Used by: the marketplace and Claude plugin specs.
 * @see build/test/TESTING.md#flow-1-install-claude
 */
export async function jsonRead<Value>(path: string): Promise<Value> {
  return JSON.parse(await readFile(join(repoRoot, path), 'utf8')) as Value;
}
