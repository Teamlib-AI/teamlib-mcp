import { describe, expect, it } from 'vitest';

import { codexInstallPlay } from './codexInstallPlay.ts';
import { codexMarketplacePath, codexPluginPath } from './constants.ts';
import { jsonRead } from './jsonRead.ts';

// Flow 10 (Codex), install: TESTING.md#flow-10-codex. Codex reads this repo's own marketplace file; the member's one
// install line adds it, installs the one plugin and signs in.

/** One plugin entry of a Codex marketplace file. */
interface CodexMarketplaceEntry {
  name: string;
  source: { source: string; path: string };
}

describe('Codex marketplace', () => {
  /**
   * The repo is a Codex marketplace named teamlib with one plugin, teamlib (recall, filing, commands, capture), from
   * its platform folder.
   * Simulates: flow 10, step 1 (Codex reads the marketplace).
   * @see build/test/TESTING.md#flow-10-codex
   * @see https://developers.openai.com/codex/plugins/build
   */
  it('lists the one plugin, teamlib, from its Codex platform folder', async () => {
    const marketplace = await jsonRead<{ name: string; plugins: CodexMarketplaceEntry[] }>(codexMarketplacePath);
    const entries = marketplace.plugins.map(({ name, source }) => ({ name, path: source.path }));

    expect({ name: marketplace.name, entries }).toEqual({
      name: 'teamlib',
      entries: [{ name: 'teamlib', path: `./${codexPluginPath}` }],
    });
  });

  /**
   * The install line from INSTALL.md, run by the pinned Codex CLI, leaves the plugin installed and enabled, and no
   * other Teamlib plugin. Its hooks still wait for the member to trust them once in /hooks.
   * Simulates: flow 10, step 2 (the member runs the install line).
   * @see build/test/TESTING.md#flow-10-codex
   */
  it(
    'installs the one plugin, enabled, with the one install line',
    async () => {
      const config = await codexInstallPlay();
      const plugins = [...config.matchAll(/\[plugins\."([^"]+@teamlib)"\]\s*\nenabled = true/g)].map((match) => match[1]);

      expect(plugins).toEqual(['teamlib@teamlib']);
    },
    240_000,
  );
});
