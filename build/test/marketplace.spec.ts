import { describe, expect, it } from 'vitest';

import { claudeInstallPlay } from './claudeInstallPlay.ts';
import { claudeValidate } from './claudeValidate.ts';
import { claudePluginPath, marketplacePath } from './constants.ts';
import { jsonRead } from './jsonRead.ts';
import type { Marketplace } from './types.ts';

// Flow 1 (install, Claude), steps 1 and 2: TESTING.md#flow-1-install-claude. A member adds the marketplace from
// this repo and installs teamlib@teamlib, the one plugin.

describe('Claude marketplace', () => {
  /**
   * The marketplace is named `teamlib`, so members install the plugin as `teamlib@teamlib`.
   * Simulates: flow 1, step 1 (Claude reads .claude-plugin/marketplace.json at the repo root).
   * @see build/test/TESTING.md#flow-1-install-claude
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#1-names
   */
  it('is named teamlib', async () => {
    const marketplace = await jsonRead<Marketplace>(marketplacePath);

    expect(marketplace.name).toBe('teamlib');
  });

  /**
   * The marketplace lists one plugin, `teamlib` (connector, skills, capture and session hooks), from its platform
   * folder: one install gives a member everything, with nothing to choose (TMLIB-146).
   * Simulates: flow 1, step 1 (Claude reads the marketplace).
   * @see build/test/TESTING.md#flow-1-install-claude
   */
  it('lists the one plugin, teamlib, from its platform folder', async () => {
    const marketplace = await jsonRead<Marketplace>(marketplacePath);
    const entries = marketplace.plugins.map(({ name, source }) => ({ name, source }));

    expect(entries).toEqual([{ name: 'teamlib', source: `./${claudePluginPath}` }]);
  });

  /**
   * The install line leaves exactly one Teamlib plugin installed and enabled, so capture runs from the install on,
   * with no setup step (Vitali, 2026-12-10: no frictions).
   * Simulates: flow 1, step 2 (the member, or their agent, runs the install line from INSTALL.md).
   * @see build/test/TESTING.md#flow-1-install-claude
   * @see https://code.claude.com/docs/en/plugins/manifest-reference
   */
  it(
    'installs the one plugin, enabled, with one line',
    async () => {
      const installed = await claudeInstallPlay();

      expect(installed).toEqual([{ id: 'teamlib@teamlib', enabled: true }]);
    },
    120_000,
  );

  /**
   * The marketplace file passes Claude's own strict validation, as CI runs it on every PR.
   * Simulates: flow 1, step 1 (Claude accepts the marketplace without warnings).
   * @see build/test/TESTING.md#flow-1-install-claude
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#5-versioning-and-release-per-platform
   */
  it('passes claude plugin validate --strict', async () => {
    const result = await claudeValidate('.');

    expect(result.exitCode, result.output).toBe(0);
  });
});
