import { describe, expect, it } from 'vitest';

import { claudeValidate } from './claudeValidate.ts';
import { captureManifestPath, capturePluginName, capturePluginPath, claudePluginPath, marketplacePath } from './constants.ts';
import { jsonRead } from './jsonRead.ts';
import type { Marketplace, PluginManifest } from './types.ts';

// Flow 1 (install, Claude), steps 1 and 2: TESTING.md#flow-1-install-claude. A member adds the marketplace from
// this repo and installs teamlib@teamlib. `it.fails` until the marketplace file exists.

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
   * The marketplace lists two plugins: `teamlib` (server, skills, reminders) and `teamlib-capture` (the capture
   * hooks), each from its own platform folder, so capture can be switched off without switching off recall.
   * Simulates: flow 1, step 2 (install teamlib@teamlib, and setup's install of teamlib-capture@teamlib).
   * @see build/test/TESTING.md#flow-1-install-claude
   */
  it.fails('lists teamlib and teamlib-capture, each from its platform folder', async () => {
    const marketplace = await jsonRead<Marketplace>(marketplacePath);
    const entries = marketplace.plugins.map(({ name, source }) => ({ name, source }));

    expect(entries).toEqual([
      { name: 'teamlib', source: `./${claudePluginPath}` },
      { name: capturePluginName, source: `./${capturePluginPath}` },
    ]);
  });

  /**
   * The capture plugin needs teamlib (it calls teamlib's server), and nothing needs the capture plugin, so Claude
   * Code lets a member disable it on its own: pausing capture keeps recall and filing.
   * Simulates: flow 1, step 2 (Claude resolves the capture plugin's dependency on install).
   * @see build/test/TESTING.md#flow-1-install-claude
   */
  it.fails('makes the capture plugin need teamlib, so pausing capture keeps recall', async () => {
    const manifest = await jsonRead<PluginManifest>(captureManifestPath);

    expect(manifest.dependencies).toEqual(['teamlib']);
  });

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
