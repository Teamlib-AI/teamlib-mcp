import { codexDirectoryBuild } from './codexDirectoryBuild.ts';
import { genericBuild } from './genericBuild.ts';
import { pluginBuild } from './pluginBuild.ts';
import type { PlatformBuild } from './types.ts';

/**
 * Builds every platform that is built today: the teamlib plugin for Claude and for Codex, the hook-free Codex
 * directory variant, and the generic skills for other agents and chat apps. The other platform folders hold a README and nothing the build owns.
 * Used by: buildCheck and buildWrite (flow 2, step 1).
 * @see build/test/TESTING.md#flow-2-build-check
 */
export async function platformsBuild(repoRoot: string): Promise<PlatformBuild[]> {
  return [
    await pluginBuild(repoRoot, 'claude'),
    await pluginBuild(repoRoot, 'codex'),
    await codexDirectoryBuild(repoRoot),
    await genericBuild(repoRoot),
  ];
}
