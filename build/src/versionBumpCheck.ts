import type { PlatformChange, VersionBumpProblem } from './types.ts';

/**
 * Refuses a PR that changes a platform's built files but keeps its version: installs stay on their cached copy
 * until the version string changes, so members would never get the change. Returns the problem, or nothing when the
 * PR leaves the platform's files alone or bumps its version.
 * Used by: CI on every PR (`versionBumpCli.ts`) (flow 4, step 2).
 * @see build/test/TESTING.md#flow-4-version-and-release
 * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#5-versioning-and-release-per-platform
 */
export function versionBumpCheck(change: PlatformChange): VersionBumpProblem[] {
  const folder = `platforms/${change.platform}/`;
  const builtFilesChanged = change.changedFiles.some((file) => file.startsWith(folder));
  if (!builtFilesChanged || change.versionBefore !== change.versionAfter) return [];
  return [{ platform: change.platform, problem: 'version-unchanged' }];
}
