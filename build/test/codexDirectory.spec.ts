import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { codexDirectoryPath, repoRoot } from './constants.ts';
import { jsonRead } from './jsonRead.ts';

// Flow 10 (Codex), the directory variant: TESTING.md#flow-10-codex. The public plugin directory takes no package
// with lifecycle hooks, so the build writes a hook-free copy of the Codex plugin. `it.fails` until built.

describe('Codex directory variant', () => {
  /**
   * The variant has no hooks: neither a hooks folder nor a hooks entry in its manifest.
   * Simulates: flow 10, variation A (a submission to the public directory).
   * @see build/test/TESTING.md#flow-10-codex
   * @see https://developers.openai.com/codex/plugins/build
   */
  it.fails('has no hooks', async () => {
    const manifest = await jsonRead<Record<string, unknown>>(`${codexDirectoryPath}/.codex-plugin/plugin.json`);
    const entries = await readdir(join(repoRoot, codexDirectoryPath));

    expect([entries.includes('hooks'), 'hooks' in manifest]).toEqual([false, false]);
  });

  /**
   * Without capture there is nothing to pause: the variant ships the librarian, setup, search, status and help.
   * Simulates: flow 10, variation A.
   * @see build/test/TESTING.md#flow-10-codex
   */
  it.fails('leaves out pause and resume', async () => {
    const skills = await readdir(join(repoRoot, codexDirectoryPath, 'skills'));

    expect(skills.toSorted()).toEqual(['help', 'librarian', 'search', 'setup', 'status']);
  });
});
