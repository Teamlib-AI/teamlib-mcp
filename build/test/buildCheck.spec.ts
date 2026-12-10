import { appendFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { repoRoot } from './constants.ts';
import { repoCopy } from './repoCopy.ts';
import { stepLoad } from './stepLoad.ts';
import type { BuildCheckModule } from './types.ts';

// Flow 2 (build check): TESTING.md#flow-2-build-check. Platform files are generated from shared/ and committed; CI
// rebuilds and compares. `it.fails` until `buildCheck` exists.

/** A generated file: the Claude setup skill, built from shared/. */
const generatedSkillPath = 'platforms/claude/skills/setup/SKILL.md';

describe('build check', () => {
  /**
   * Building every built platform from shared/ gives exactly the committed platform files.
   * Simulates: flow 2, steps 2 and 3, on the committed repo.
   * @see build/test/TESTING.md#flow-2-build-check
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#2-repo-layout
   */
  it.fails('finds the committed platform files equal to the build', async () => {
    const { buildCheck } = await stepLoad<BuildCheckModule>('buildCheck');

    expect(await buildCheck(repoRoot)).toEqual([]);
  });

  /**
   * A hand edit to a generated file is reported by path, so nobody changes a platform file without shared/.
   * Simulates: flow 2, variation A (a PR edits platforms/claude directly).
   * @see build/test/TESTING.md#flow-2-build-check
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#2-repo-layout
   */
  it.fails('reports a hand-edited generated file', async () => {
    const { buildCheck } = await stepLoad<BuildCheckModule>('buildCheck');
    const copyRoot = await repoCopy();
    await mkdir(dirname(join(copyRoot, generatedSkillPath)), { recursive: true });
    await appendFile(join(copyRoot, generatedSkillPath), '\nEdited by hand.\n');

    expect(await buildCheck(copyRoot)).toEqual([generatedSkillPath]);
  });
});
