import { cp, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';

import { repoRoot } from './constants.ts';

/**
 * Copies the repo, without `.git` and `node_modules`, to a fresh temporary folder, so a test can change a file the
 * way a careless PR would and run a check on the result without touching the real repo.
 * Used by: the variation tests of the build, tool-name and secrets checks.
 * @see build/test/TESTING.md
 */
export async function repoCopy(): Promise<string> {
  const copyRoot = await mkdtemp(join(tmpdir(), 'teamlib-mcp-'));
  const skipped = [`${sep}.git`, `${sep}node_modules`];

  await cp(repoRoot, copyRoot, {
    recursive: true,
    filter: (source) => !skipped.some((name) => source.endsWith(name) || source.includes(`${name}${sep}`)),
  });
  return copyRoot;
}
