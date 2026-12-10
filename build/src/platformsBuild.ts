import { captureBuild } from './captureBuild.ts';
import { codexDirectoryBuild } from './codexDirectoryBuild.ts';
import { genericBuild } from './genericBuild.ts';
import { pluginBuild } from './pluginBuild.ts';
import type { PlatformBuild } from './types.ts';

/**
 * Builds every platform that is built today: the teamlib and teamlib-capture plugins for Claude and Codex, the
 * hook-free Codex directory variant, and the generic entry point for other agents. The other platform folders hold a README and nothing the build owns.
 * Used by: buildCheck and buildWrite (flow 2, step 1).
 * @see build/test/TESTING.md#flow-2-build-check
 */
export async function platformsBuild(repoRoot: string): Promise<PlatformBuild[]> {
  return [
    await pluginBuild(repoRoot, 'claude'),
    await captureBuild(repoRoot, 'claude'),
    await pluginBuild(repoRoot, 'codex'),
    await captureBuild(repoRoot, 'codex'),
    await codexDirectoryBuild(repoRoot),
    await genericBuild(repoRoot),
  ];
}
