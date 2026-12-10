import { claudeBuild } from './claudeBuild.ts';
import { claudeCaptureBuild } from './claudeCaptureBuild.ts';
import type { PlatformBuild } from './types.ts';

/**
 * Builds every platform that is built today: the Claude plugin and the Claude capture plugin. The other platform
 * folders hold a README and nothing the build owns.
 * Used by: buildCheck and buildWrite (flow 2, step 1).
 * @see build/test/TESTING.md#flow-2-build-check
 */
export async function platformsBuild(repoRoot: string): Promise<PlatformBuild[]> {
  return [await claudeBuild(repoRoot), await claudeCaptureBuild(repoRoot)];
}
