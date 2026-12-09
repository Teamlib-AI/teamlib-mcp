import { describe, expect, it } from 'vitest';

import { codexInstallPlay } from './codexInstallPlay.ts';
import { codexCapturePath, codexMarketplacePath, codexPluginPath } from './constants.ts';
import { jsonRead } from './jsonRead.ts';

// Flow 10 (Codex), install: TESTING.md#flow-10-codex. Codex reads this repo's own marketplace file; the member's one
// install line adds it, installs both plugins and signs in. `it.fails` until the Codex packages are built.

/** One plugin entry of a Codex marketplace file. */
interface CodexMarketplaceEntry {
  name: string;
  source: { source: string; path: string };
}

describe('Codex marketplace', () => {
  /**
   * The repo is a Codex marketplace named teamlib with two plugins: teamlib (recall, filing, commands) and
   * teamlib-capture (the capture hooks), each from its own platform folder.
   * Simulates: flow 10, step 1 (Codex reads the marketplace).
   * @see build/test/TESTING.md#flow-10-codex
   * @see https://developers.openai.com/codex/plugins/build
   */
  it.fails('lists teamlib and teamlib-capture, each from its Codex platform folder', async () => {
    const marketplace = await jsonRead<{ name: string; plugins: CodexMarketplaceEntry[] }>(codexMarketplacePath);
    const entries = marketplace.plugins.map(({ name, source }) => ({ name, path: source.path }));

    expect({ name: marketplace.name, entries }).toEqual({
      name: 'teamlib',
      entries: [
        { name: 'teamlib', path: `./${codexPluginPath}` },
        { name: 'teamlib-capture', path: `./${codexCapturePath}` },
      ],
    });
  });

  /**
   * The install line from INSTALL.md, run by the pinned Codex CLI, leaves both plugins installed and enabled. Their
   * hooks still wait for the member to trust them once, after setup's disclosure.
   * Simulates: flow 10, step 2 (the member runs the install line).
   * @see build/test/TESTING.md#flow-10-codex
   */
  it.fails(
    'installs both plugins with the one install line',
    async () => {
      const config = await codexInstallPlay();
      const enabled = ['teamlib@teamlib', 'teamlib-capture@teamlib'].filter((id) =>
        new RegExp(`\\[plugins\\."${id}"\\]\\s*\\nenabled = true`).test(config),
      );

      expect(enabled).toEqual(['teamlib@teamlib', 'teamlib-capture@teamlib']);
    },
    240_000,
  );
});
