import { releaseTagRead } from './releaseTagRead.ts';
import type { ReleaseTagProblem } from './types.ts';

/**
 * Compares a release tag's version with the version in its platform's manifest. Null when they are equal, else the
 * mismatch, so a GitHub release never names a version members can't install. A tag that names no built platform is
 * an error: check it with releaseTagRead first.
 * Used by: the release step on a pushed tag (flow 4, step 4).
 * @see build/test/TESTING.md#flow-4-version-and-release
 * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#5-versioning-and-release-per-platform
 */
export function releaseTagCheck(tag: string, manifestVersion: string): ReleaseTagProblem | null {
  const release = releaseTagRead(tag);
  if (release === null) throw new Error(`${tag} is not a release tag of a built platform`);
  if (release.version === manifestVersion) return null;
  return { problem: 'version-mismatch', tagVersion: release.version, manifestVersion };
}
