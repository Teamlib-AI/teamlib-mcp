import { builtPlatforms, releaseTagPattern } from './constants.ts';
import type { Platform, ReleaseTag } from './types.ts';

/**
 * Reads a release tag such as `claude-v1.2.0`: the platform it releases, the version, and the manifest that holds
 * that platform's version. Null when the tag is not `<platform>-vX.Y.Z` or names a platform that is not built (such
 * as `codex-v1.0.0` while Codex is a README), so such a tag releases nothing.
 * Used by: the release step on a pushed tag (flow 4, step 3).
 * @see build/test/TESTING.md#flow-4-version-and-release
 * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#5-versioning-and-release-per-platform
 */
export function releaseTagRead(tag: string): ReleaseTag | null {
  const [, platform, version] = releaseTagPattern.exec(tag) ?? [];
  if (platform === undefined || version === undefined || !Object.hasOwn(builtPlatforms, platform)) return null;
  const built = builtPlatforms[platform as keyof typeof builtPlatforms];
  return { platform: platform as Platform, version, manifestPath: built.manifestPath };
}
