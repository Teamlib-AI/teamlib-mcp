import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { filesList } from './filesList.ts';
import { platformsBuild } from './platformsBuild.ts';

/**
 * Builds every built platform from `shared/` and compares the result with the committed files the build owns.
 * Returns, sorted and repo-relative, each generated file that is missing or differs, and each committed file in a
 * generated folder that the build no longer makes. Empty means the committed platform files are the build.
 * Used by: CI on every PR, through `pnpm test` (flow 2, steps 1 to 3).
 * @see build/test/TESTING.md#flow-2-build-check
 */
export async function buildCheck(repoRoot: string): Promise<string[]> {
  const differing = new Set<string>();

  for (const platform of await platformsBuild(repoRoot)) {
    const committed = (await Promise.all(platform.generatedRoots.map((root) => filesList(repoRoot, root)))).flat();
    for (const path of committed) if (!platform.files.has(path)) differing.add(path);

    for (const [path, content] of platform.files) {
      const current = await readFile(join(repoRoot, path), 'utf8').catch(() => null);
      if (current !== content) differing.add(path);
    }
  }
  return [...differing].toSorted();
}
