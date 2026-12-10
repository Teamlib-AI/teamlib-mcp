import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { ignoredFileNames } from './constants.ts';

/**
 * Lists every file under a repo-relative path, recursively, as sorted repo-relative paths with `/` separators. A
 * path that names a file gives that file; a path that does not exist gives nothing, as for a platform not built yet.
 * Used by: the build check, the build writer, and the tool-name, secrets and version checks.
 * @see build/test/TESTING.md
 */
export async function filesList(repoRoot: string, path: string): Promise<string[]> {
  const entries = await readdir(join(repoRoot, path), { recursive: true, withFileTypes: true }).catch(
    (error: unknown) => {
      const code = (error as { code?: string }).code;
      if (code === 'ENOENT') return [];
      // A file, not a folder: the path itself is the one file to report.
      if (code === 'ENOTDIR') return null;
      throw error;
    },
  );
  if (entries === null) return [path];

  return entries
    .filter((entry) => entry.isFile() && !ignoredFileNames.includes(entry.name))
    .map((entry) => join(entry.parentPath, entry.name).slice(repoRoot.length + 1).split('\\').join('/'))
    .toSorted();
}
