import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { filesList } from './filesList.ts';
import { platformsBuild } from './platformsBuild.ts';

/**
 * Writes every built platform's generated files from `shared/` and removes generated files the build no longer
 * makes, so the committed files match the build afterwards. Returns the repo-relative paths written or removed.
 * Used by: `pnpm build`, run after every change to `shared/` (flow 2).
 * @see build/test/TESTING.md#flow-2-build-check
 */
export async function buildWrite(repoRoot: string): Promise<string[]> {
  const touched: string[] = [];

  for (const platform of await platformsBuild(repoRoot)) {
    const committed = (await Promise.all(platform.generatedRoots.map((root) => filesList(repoRoot, root)))).flat();
    for (const path of committed.filter((file) => !platform.files.has(file))) {
      await rm(join(repoRoot, path));
      touched.push(path);
    }
    for (const [path, content] of platform.files) {
      await mkdir(dirname(join(repoRoot, path)), { recursive: true });
      await writeFile(join(repoRoot, path), content);
      touched.push(path);
    }
  }
  return touched.toSorted();
}
