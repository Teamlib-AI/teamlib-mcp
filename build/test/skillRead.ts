import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { repoRoot } from './constants.ts';

/**
 * Reads a committed skill file: its frontmatter `description` (unquoted) and its body after the frontmatter.
 * Fails with ENOENT while the skill is not built.
 * Used by: the librarian skill spec.
 * @see build/test/TESTING.md#phase-2-behaviour
 */
export async function skillRead(path: string): Promise<{ description: string; body: string }> {
  const text = await readFile(join(repoRoot, path), 'utf8');
  const [, frontmatter = '', body = ''] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text) ?? [];
  const description = /^description:\s*(.*)$/m.exec(frontmatter)?.[1]?.trim().replace(/^["']|["']$/g, '') ?? '';
  return { description, body };
}
