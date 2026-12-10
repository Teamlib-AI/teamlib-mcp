import { describe, expect, it } from 'vitest';

import { claudeManifestPath, repoRoot } from './constants.ts';
import { stepLoad } from './stepLoad.ts';
import type { VersionBumpCheckModule, VersionSourcesModule } from './types.ts';

// Flow 4 (version and release), steps 1 and 2: TESTING.md#flow-4-version-and-release. One version per platform,
// in its manifest; members only get a change when that string changes. `it.fails` until the steps exist.

describe('version', () => {
  /**
   * The Claude version is declared in the plugin manifest and nowhere else (not in the marketplace entry).
   * Simulates: flow 4, step 1 (Claude reads the version from the manifest first).
   * @see build/test/TESTING.md#flow-4-version-and-release
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#5-versioning-and-release-per-platform
   */
  it.fails('lives only in the Claude plugin manifest', async () => {
    const { versionSources } = await stepLoad<VersionSourcesModule>('versionSources');

    expect(await versionSources(repoRoot, 'claude')).toEqual([claudeManifestPath]);
  });

  /**
   * A PR that changes Claude's built files but keeps its version is refused: members would never get the change.
   * Simulates: flow 4, step 2 (CI check 3 on a PR without a bump).
   * @see build/test/TESTING.md#flow-4-version-and-release
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#5-versioning-and-release-per-platform
   */
  it.fails('refuses changed built files without a version bump', async () => {
    const { versionBumpCheck } = await stepLoad<VersionBumpCheckModule>('versionBumpCheck');
    const change = {
      platform: 'claude' as const,
      changedFiles: ['platforms/claude/skills/setup/SKILL.md'],
      versionBefore: '1.2.0',
      versionAfter: '1.2.0',
    };

    expect(versionBumpCheck(change)).toEqual([{ platform: 'claude', problem: 'version-unchanged' }]);
  });
});
