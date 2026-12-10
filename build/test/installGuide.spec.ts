import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { capturePluginName, claudeInstallLine, codexInstallLine, installGuidePath, repoRoot } from './constants.ts';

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
   * INSTALL.md says that owners and admins can switch capture off for their organization.
   * Simulates: flow 1, step 2 (the member reads the guide).
   * @see build/test/TESTING.md#flow-1-install-claude
   */
  it('says that owners and admins can switch capture off', async () => {
    const guide = await readFile(join(repoRoot, installGuidePath), 'utf8');

    expect(/owners? (and|or) admins?[^.]*switch capture off/i.test(guide)).toBe(true);
  });

  /**
   * Capture is on from the install, with no setup step to switch it on (Vitali, 2026-12-10: no frictions); the guide
   * still says plainly how to pause it and how to remove it.
   * Simulates: flow 1, step 2 (the member reads the guide).
   * @see build/test/TESTING.md#flow-1-install-claude
   */
  it('says capture is on from the install, and how to pause or remove it', async () => {
    const guide = await readFile(join(repoRoot, installGuidePath), 'utf8');
    const said = [
      /capture starts \*\*on\*\*/i.test(guide),
      /starts \*\*off\*\*|unless you say no|say no to capture/i.test(guide),
      guide.includes('/teamlib:pause'),
      guide.includes(`claude plugin uninstall ${capturePluginName}@teamlib`),
      guide.includes(`codex plugin remove ${capturePluginName}@teamlib`),
    ];

    expect(said).toEqual([true, false, true, true, true]);
  });

  /**
   * Teamlib states no retention period or limit for now (Vitali, 2026-12-10: no limits; raw turns kept with no stated
   * expiry): no text a member or their agent reads names one.
   * Simulates: flow 1, step 2 and flow 9, step 4 (the member reads the guide, the agent reads the skills).
   * @see build/test/TESTING.md#flow-1-install-claude
   */
  it('states no retention period or limit anywhere a member or agent reads', async () => {
    const files = [installGuidePath, 'shared/hooks/texts.json', 'shared/generic/SETUP.md'];
    for (const root of ['shared/skills', 'platforms']) {
      const entries = await readdir(join(repoRoot, root), { recursive: true });
      files.push(...entries.filter((entry) => entry.endsWith('.md') && !entry.includes('evals')).map((entry) => join(root, entry)));
    }
    const stating = [];
    for (const file of files) if (/\b\d+ months\b|plan limit|retention|rate limit/i.test(await readFile(join(repoRoot, file), 'utf8'))) stating.push(file);

    expect(stating).toEqual([]);
  });
});
