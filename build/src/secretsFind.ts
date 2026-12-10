import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { installedRoots, secretPatterns } from './constants.ts';
import { filesList } from './filesList.ts';
import { jsonSecretKeyHas } from './jsonSecretKeyHas.ts';

/**
 * Finds every file a member installs (the marketplace file, `shared/`, `platforms/`) that holds a secret: text that
 * looks like a token, key or Authorization header, or a JSON file with a credential key such as `headers`. Returns
 * the files, sorted and repo-relative; empty means nothing installed can leak a credential or switch OAuth off.
 * Used by: CI on every PR, through `pnpm test` (flow 1, variation A).
 * @see build/test/TESTING.md#flow-1-install-claude
 * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#fixed-decisions
 */
export async function secretsFind(repoRoot: string): Promise<string[]> {
  const files = (await Promise.all(installedRoots.map((root) => filesList(repoRoot, root)))).flat();
  const found: string[] = [];

  for (const file of files) {
    const text = await readFile(join(repoRoot, file), 'utf8');
    if (secretPatterns.some((pattern) => pattern.test(text)) || (file.endsWith('.json') && jsonHasSecret(text))) {
      found.push(file);
    }
  }
  return found.toSorted();
}

/**
 * Whether a JSON file's text has a credential key. A file that does not parse is reported too: a broken config
 * can't be checked, and it fails elsewhere anyway.
 * Used by: secretsFind.
 * @see build/test/TESTING.md#flow-1-install-claude
 */
function jsonHasSecret(text: string): boolean {
  try {
    return jsonSecretKeyHas(JSON.parse(text));
  } catch {
    return true;
  }
}
