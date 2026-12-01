import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { liveToolNames, repoRoot } from './constants.ts';
import { repoCopy } from './repoCopy.ts';
import { stepLoad } from './stepLoad.ts';
import type { CanonicalTool, ToolMirrorBuildModule, ToolMirrorReadModule, ToolNamesCheckModule } from './types.ts';

// Flow 3 (tool names): TESTING.md#flow-3-tool-names. The mirror holds the API surface plan's canonical list joined
// with what Teamlib-AI/teamlib main's MCP server serves; skills and hook texts name only canonical tools that exist in
// the phase the plugin targets (Next today: the seven live tools). `it.fails` until the mirror and `toolNamesCheck`
// exist.

/** A text added under shared/ by the variation tests. */
const extraTextPath = 'shared/extra.md';

describe('tool names', () => {
  /**
   * The mirror in shared/ holds the seven tools teamlib main serves, by their canonical, verb-first names.
   * Simulates: flow 3, step 1 (the sync step has mirrored the plan's list and the server's tools/list).
   * @see build/test/TESTING.md#flow-3-tool-names
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/api/2026-11-28-mcp-tools.md#the-seven-tools
   */
  it.fails('mirrors the seven live tools by their canonical names', async () => {
    const { toolMirrorRead } = await stepLoad<ToolMirrorReadModule>('toolMirrorRead');
    const tools = await toolMirrorRead(repoRoot);

    expect(tools.filter((tool) => tool.description !== undefined).map((tool) => tool.name)).toEqual(liveToolNames);
  });

  /**
   * Each live tool carries the server's own description and input schema, and its when-to-call sentence is the one
   * the description starts with, so skills and hooks can quote the words the agent also reads in tools/list.
   * Simulates: flow 3, step 1 (the server's side of the mirror).
   * @see build/test/TESTING.md#flow-3-tool-names
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#21-where-the-tool-list-comes-from
   */
  it.fails("takes each live tool's description and input schema from the server", async () => {
    const { toolMirrorRead } = await stepLoad<ToolMirrorReadModule>('toolMirrorRead');
    const live = (await toolMirrorRead(repoRoot)).filter((tool) => liveToolNames.includes(tool.name));
    const incomplete = live.filter(
      (tool) => tool.description?.startsWith(tool.when) !== true || tool.inputSchema?.type !== 'object',
    );

    expect(incomplete.map((tool) => tool.name)).toEqual([]);
  });

  /**
   * A tool the server serves but the canonical list does not name stops the sync, so the mirror never carries a name
   * the plan has not agreed (the plan has no tool that deletes, for example).
   * Simulates: flow 3, variation C (the server lists `delete_entry`).
   * @see build/test/TESTING.md#flow-3-tool-names
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-api-surface/PLAN.md#canonical-tool-names
   */
  it.fails('refuses a served tool that is not canonical', async () => {
    const { toolMirrorBuild } = await stepLoad<ToolMirrorBuildModule>('toolMirrorBuild');
    const canonical: CanonicalTool[] = [{ name: 'read_entry', phase: 'mvp', when: 'Call this to read an entry.' }];
    const served = {
      instructions: "You are the team's librarian.",
      tools: [{ name: 'delete_entry', description: 'Call this to delete an entry.', inputSchema: { type: 'object' } }],
    };

    expect(() => toolMirrorBuild(canonical, served)).toThrow(/delete_entry/);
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
   * A text that uses a canonical tool from a later phase is refused while the plugin targets the live tools.
   * Simulates: flow 3, variation B (a skill says `write_entries` before it ships).
   * @see build/test/TESTING.md#flow-3-tool-names
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#6-fixing-tmlib-72-making-the-agent-actually-use-teamlib
   */
  it.fails('refuses a tool from a later phase', async () => {
    const { toolNamesCheck } = await stepLoad<ToolNamesCheckModule>('toolNamesCheck');
    const copyRoot = await repoCopy();
    await writeFile(join(copyRoot, extraTextPath), 'File them all at once with `write_entries`.\n');

    expect(await toolNamesCheck(copyRoot)).toEqual([
      { file: extraTextPath, tool: 'write_entries', problem: 'phase-not-reached' },
    ]);
  });
});
