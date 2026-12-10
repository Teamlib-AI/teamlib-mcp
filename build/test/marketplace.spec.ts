import { describe, expect, it } from 'vitest';

import { claudeValidate } from './claudeValidate.ts';
import { claudePluginPath, marketplacePath } from './constants.ts';
import { jsonRead } from './jsonRead.ts';
import type { Marketplace } from './types.ts';

// Flow 1 (install, Claude), steps 1 and 2: TESTING.md#flow-1-install-claude. A member adds the marketplace from
// this repo and installs teamlib@teamlib. `it.fails` until the marketplace file exists.

describe('Claude marketplace', () => {
  /**
   * The marketplace is named `teamlib`, so members install the plugin as `teamlib@teamlib`.
   * Simulates: flow 1, step 1 (Claude reads .claude-plugin/marketplace.json at the repo root).
   * @see build/test/TESTING.md#flow-1-install-claude
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#1-names
   */
  it.fails('is named teamlib', async () => {
    const marketplace = await jsonRead<Marketplace>(marketplacePath);

    expect(marketplace.name).toBe('teamlib');
  });

  /**
   * The marketplace lists exactly one plugin, `teamlib`, from the Claude platform folder of this repo.
   * Simulates: flow 1, step 2 (install teamlib@teamlib resolves the entry's relative source).
   * @see build/test/TESTING.md#flow-1-install-claude
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#2-repo-layout
   */
  it.fails('lists one plugin, teamlib, from platforms/claude', async () => {
    const marketplace = await jsonRead<Marketplace>(marketplacePath);
    const entries = marketplace.plugins.map(({ name, source }) => ({ name, source }));

    expect(entries).toEqual([{ name: 'teamlib', source: `./${claudePluginPath}` }]);
  });

  /**
   * The marketplace file passes Claude's own strict validation, as CI runs it on every PR.
   * Simulates: flow 1, step 1 (Claude accepts the marketplace without warnings).
   * @see build/test/TESTING.md#flow-1-install-claude
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#5-versioning-and-release-per-platform
   */
  it.fails('passes claude plugin validate --strict', async () => {
    const result = await claudeValidate('.');

    expect(result.exitCode, result.output).toBe(0);
  });
});
