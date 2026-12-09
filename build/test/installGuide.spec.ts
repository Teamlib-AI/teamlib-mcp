import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { claudeInstallLine, codexInstallLine, installGuidePath, repoRoot } from './constants.ts';

// Flow 1 (install), the guide: TESTING.md#flow-1-install-claude. INSTALL.md is the one place with install steps;
// its Claude Code line is the one the install test runs.

describe('install guide', () => {
  /**
   * The line a member copies from INSTALL.md is the very line the install test proves installs both plugins.
   * Simulates: flow 1, step 2 (the member reads the guide).
   * @see build/test/TESTING.md#flow-1-install-claude
   */
  it('gives the one install line that installs both plugins', async () => {
    const guide = await readFile(join(repoRoot, installGuidePath), 'utf8');

    expect(guide).toContain(claudeInstallLine);
  });

  /**
   * The Codex line in INSTALL.md is the one the Codex install test runs, sign-in included.
   * Simulates: flow 10, step 2 (the member reads the guide).
   * @see build/test/TESTING.md#flow-10-codex
   */
  it('gives the Codex install line, with the sign-in right after', async () => {
    const guide = await readFile(join(repoRoot, installGuidePath), 'utf8');

    expect(guide).toContain(codexInstallLine);
  });

  /**
   * INSTALL.md tells a member before they install that the folder path is sent and only its last folder name kept.
   * Simulates: flow 1, step 2 (the member reads the guide).
   * @see build/test/TESTING.md#flow-1-install-claude
   */
  it('says the folder path is sent and only its last folder name is kept', async () => {
    const guide = await readFile(join(repoRoot, installGuidePath), 'utf8');

    expect(/folder's path[^.]*sent[^.]*only the last folder name[^.]*kept/i.test(guide)).toBe(true);
  });

  /**
   * INSTALL.md says how long turns are kept and that owners and admins can switch capture off for their organization.
   * Simulates: flow 1, step 2 (the member reads the guide).
   * @see build/test/TESTING.md#flow-1-install-claude
   */
  it('says how long turns are kept and that owners and admins can switch capture off', async () => {
    const guide = await readFile(join(repoRoot, installGuidePath), 'utf8');

    expect([/12 months[^.]*6 months/i.test(guide), /owners? (and|or) admins?[^.]*switch capture off/i.test(guide)]).toEqual([true, true]);
  });
});
