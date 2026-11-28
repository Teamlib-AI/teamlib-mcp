import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { mvpToolNames, repoRoot } from './constants.ts';
import { repoCopy } from './repoCopy.ts';
import { stepLoad } from './stepLoad.ts';
import type { ToolMirrorReadModule, ToolNamesCheckModule } from './types.ts';

// Flow 3 (tool names): TESTING.md#flow-3-tool-names. Skills and hook texts name only canonical tools that exist in
// the phase the plugin targets (MVP today). `it.fails` until the mirror and `toolNamesCheck` exist.

/** A text added under shared/ by the variation tests. */
const extraTextPath = 'shared/extra.md';

describe('tool names', () => {
  /**
   * The mirror in shared/ holds the four MVP tools by their canonical, verb-first names.
   * Simulates: flow 3, step 1 (the sync step has mirrored the API surface plan's list).
   * @see build/test/TESTING.md#flow-3-tool-names
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#21-where-the-tool-list-comes-from
   */
  it.fails('mirrors the four MVP tools by their canonical names', async () => {
    const { toolMirrorRead } = await stepLoad<ToolMirrorReadModule>('toolMirrorRead');
    const tools = await toolMirrorRead(repoRoot);

    expect(tools.filter((tool) => tool.phase === 'mvp').map((tool) => tool.name)).toEqual(mvpToolNames);
  });

  /**
   * Every tool the committed shared and platform texts name is canonical and in the plugin's phase.
   * Simulates: flow 3, steps 2 and 3, on the committed repo.
   * @see build/test/TESTING.md#flow-3-tool-names
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#5-versioning-and-release-per-platform
   */
  it.fails('finds only canonical tools in the committed texts', async () => {
    const { toolNamesCheck } = await stepLoad<ToolNamesCheckModule>('toolNamesCheck');

    expect(await toolNamesCheck(repoRoot)).toEqual([]);
  });

  /**
   * A text that still uses an old, noun-first name is refused: that name is gone after the API rename.
   * Simulates: flow 3, variation A (a skill says `memory_item_write`).
   * @see build/test/TESTING.md#flow-3-tool-names
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#fixed-decisions
   */
  it.fails('refuses an old tool name', async () => {
    const { toolNamesCheck } = await stepLoad<ToolNamesCheckModule>('toolNamesCheck');
    const copyRoot = await repoCopy();
    await writeFile(join(copyRoot, extraTextPath), 'File it with `memory_item_write`.\n');

    expect(await toolNamesCheck(copyRoot)).toEqual([{ file: extraTextPath, tool: 'memory_item_write', problem: 'unknown' }]);
  });

  /**
   * A text that uses a canonical tool from a later phase is refused while the plugin targets the MVP tools.
   * Simulates: flow 3, variation B (a skill says `search_catalog` before it ships).
   * @see build/test/TESTING.md#flow-3-tool-names
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#6-fixing-tmlib-72-making-the-agent-actually-use-teamlib
   */
  it.fails('refuses a tool from a later phase', async () => {
    const { toolNamesCheck } = await stepLoad<ToolNamesCheckModule>('toolNamesCheck');
    const copyRoot = await repoCopy();
    await writeFile(join(copyRoot, extraTextPath), 'Look it up with `search_catalog` first.\n');

    expect(await toolNamesCheck(copyRoot)).toEqual([
      { file: extraTextPath, tool: 'search_catalog', problem: 'phase-not-reached' },
    ]);
  });
});
