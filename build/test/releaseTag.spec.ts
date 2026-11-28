import { describe, expect, it } from 'vitest';

import { claudeManifestPath } from './constants.ts';
import { stepLoad } from './stepLoad.ts';
import type { ReleaseTagCheckModule, ReleaseTagReadModule } from './types.ts';

// Flow 4 (version and release), steps 3 and 4: TESTING.md#flow-4-version-and-release. Tags are
// <platform>-vX.Y.Z; a tag releases one platform and must match its manifest. `it.fails` until the steps exist.

describe('release tag', () => {
  /**
   * `claude-v1.2.0` releases the Claude package at 1.2.0, whose version is in the Claude plugin manifest.
   * Simulates: flow 4, step 3 (CI on a pushed tag picks the platform to rebuild).
   * @see build/test/TESTING.md#flow-4-version-and-release
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#5-versioning-and-release-per-platform
   */
  it.fails('maps claude-v1.2.0 to the Claude manifest', async () => {
    const { releaseTagRead } = await stepLoad<ReleaseTagReadModule>('releaseTagRead');

    expect(releaseTagRead('claude-v1.2.0')).toEqual({ platform: 'claude', version: '1.2.0', manifestPath: claudeManifestPath });
  });

  /**
   * A tag for a platform that is not built yet releases nothing.
   * Simulates: flow 4, variation A (someone tags codex-v1.0.0 while codex holds only a README).
   * @see build/test/TESTING.md#flow-4-version-and-release
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#7-phases
   */
  it.fails('refuses a tag for a platform that is not built', async () => {
    const { releaseTagRead } = await stepLoad<ReleaseTagReadModule>('releaseTagRead');

    expect(releaseTagRead('codex-v1.0.0')).toBeNull();
  });

  /**
   * A tag whose version is not the manifest's is refused, so a GitHub release never names a version members can't get.
   * Simulates: flow 4, step 4 (claude-v1.3.0 pushed while the manifest still says 1.2.0).
   * @see build/test/TESTING.md#flow-4-version-and-release
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#5-versioning-and-release-per-platform
   */
  it.fails('refuses a tag that does not match the manifest version', async () => {
    const { releaseTagCheck } = await stepLoad<ReleaseTagCheckModule>('releaseTagCheck');

    expect(releaseTagCheck('claude-v1.3.0', '1.2.0')).toEqual({
      problem: 'version-mismatch',
      tagVersion: '1.3.0',
      manifestVersion: '1.2.0',
    });
  });
});
