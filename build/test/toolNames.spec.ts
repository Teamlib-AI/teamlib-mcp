import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { captureContractPath, liveToolNames, repoRoot, servedToolNames, toolListPath } from './constants.ts';
import { jsonRead } from './jsonRead.ts';
import { repoCopy } from './repoCopy.ts';
import { stepLoad } from './stepLoad.ts';
import type {
  CanonicalTool,
  CaptureContract,
  ToolListSplit,
  ToolMirrorBuildModule,
  ToolMirrorReadModule,
  ToolNamesCheckModule,
} from './types.ts';

// Flow 3 (tool names): TESTING.md#flow-3-tool-names. The mirror holds the API surface plan's canonical list joined
// with what Teamlib-AI/teamlib main's MCP server serves; skills and hook texts name only canonical tools that exist in
// the phase the plugin targets (Next today: the seven live tools).

/** A text added under shared/ by the variation tests. */
const extraTextPath = 'shared/extra.md';

/** A built skill added by the variation tests: a text the agent reads. */
const extraSkillPath = 'platforms/claude/skills/extra/SKILL.md';

describe('tool names', () => {
  /**
   * The mirror in shared/ holds every tool Teamlib serves, listed or hidden, by its verb-first name, with the
   * server's fields (lean MCP stack, PR 291's head).
   * Simulates: flow 3, step 1 (the sync step has mirrored the plan's list and the server's tools/list).
   * @see build/test/TESTING.md#flow-3-tool-names
   */
  it('mirrors the tools teamlib main serves by their names', async () => {
    const { toolMirrorRead } = await stepLoad<ToolMirrorReadModule>('toolMirrorRead');
    const tools = await toolMirrorRead(repoRoot);

    expect(tools.filter((tool) => tool.description !== undefined).map((tool) => tool.name).toSorted()).toEqual(servedToolNames);
  });

  /**
   * Teamlib lists only seven tools to the plugin and hides the rest (lean MCP design, PR 292): the mirror marks every
   * served tool but those hidden, and the seven are the ones the plugin's tool list calls directly.
   * Simulates: flow 3, step 1 (the sync step lists the server's tools, then its hidden ones).
   * @see build/test/TESTING.md#flow-3-tool-names
   */
  it('marks every served tool but the listed seven hidden', async () => {
    const { toolMirrorRead } = await stepLoad<ToolMirrorReadModule>('toolMirrorRead');
    const toolList = await jsonRead<ToolListSplit>(toolListPath);
    const listed = (await toolMirrorRead(repoRoot)).filter((tool) => tool.description !== undefined && tool.hidden !== true);

    expect(listed.map((tool) => tool.name).toSorted()).toEqual(toolList.loaded.toSorted());
  });

  /**
   * A hidden tool is mirrored with the input schema its runner checks its arguments against: `write_facts` takes an
   * entry id and the facts, and the capture switches take no arguments.
   * Simulates: flow 3, step 1 (the server's side of the mirror, for hidden tools).
   * @see build/test/TESTING.md#flow-3-tool-names
   */
  it("mirrors each hidden tool's input schema", async () => {
    const { toolMirrorRead } = await stepLoad<ToolMirrorReadModule>('toolMirrorRead');
    const byName = new Map((await toolMirrorRead(repoRoot)).map((tool) => [tool.name, tool]));
    const inputs = (name: string): string[] => Object.keys((byName.get(name)?.inputSchema?.['properties'] ?? {}) as object).toSorted();

    expect([inputs('write_facts'), inputs('pause_capture'), inputs('read_capture_status')]).toEqual([['entryId', 'facts'], [], []]);
  });

  /**
   * Each live tool carries the server's own description and input schema, and its when-to-call sentence is the one
   * the description starts with, so skills and hooks can quote the words the agent also reads in tools/list.
   * Simulates: flow 3, step 1 (the server's side of the mirror).
   * @see build/test/TESTING.md#flow-3-tool-names
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#21-where-the-tool-list-comes-from
   */
  it("takes each live tool's description and input schema from the server", async () => {
    const { toolMirrorRead } = await stepLoad<ToolMirrorReadModule>('toolMirrorRead');
    const live = (await toolMirrorRead(repoRoot)).filter((tool) => liveToolNames.includes(tool.name));
    const incomplete = live.filter(
      (tool) => tool.description?.startsWith(tool.when) !== true || tool.inputSchema?.type !== 'object',
    );

    expect(incomplete.map((tool) => tool.name)).toEqual([]);
  });

  /**
   * A tool the server serves but the plan's table does not name is mirrored as served: the server is what the
   * agent sees, the plan only says what is still to come.
   * Simulates: flow 3, variation C (the server lists `read_library`, which the plan does not name).
   * @see build/test/TESTING.md#flow-3-tool-names
   */
  it('mirrors a served tool the plan does not name', async () => {
    const { toolMirrorBuild } = await stepLoad<ToolMirrorBuildModule>('toolMirrorBuild');
    const canonical: CanonicalTool[] = [{ name: 'read_entry', phase: 'mvp', when: 'Call this to read an entry.' }];
    const served = {
      instructions: "You are the team's librarian.",
      tools: [{ name: 'read_library', description: 'Call this to read a library.', inputSchema: { type: 'object' } }],
    };

    expect(toolMirrorBuild(canonical, served).map((tool) => tool.name)).toEqual(['read_entry', 'read_library']);
  });

  /**
   * Every tool the committed shared and platform texts name is canonical and in the plugin's phase.
   * Simulates: flow 3, steps 2 and 3, on the committed repo.
   * @see build/test/TESTING.md#flow-3-tool-names
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#5-versioning-and-release-per-platform
   */
  it('finds only canonical tools in the committed texts', async () => {
    const { toolNamesCheck } = await stepLoad<ToolNamesCheckModule>('toolNamesCheck');

    expect(await toolNamesCheck(repoRoot)).toEqual([]);
  });

  /**
   * A text that still uses an old, noun-first name is refused: that name is gone after the API rename.
   * Simulates: flow 3, variation A (a skill says `memory_item_write`).
   * @see build/test/TESTING.md#flow-3-tool-names
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#fixed-decisions
   */
  it('refuses an old tool name', async () => {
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
  it('refuses a tool from a later phase', async () => {
    const { toolNamesCheck } = await stepLoad<ToolNamesCheckModule>('toolNamesCheck');
    const copyRoot = await repoCopy();
    await writeFile(join(copyRoot, extraTextPath), 'File them all at once with `write_entries`.\n');

    expect(await toolNamesCheck(copyRoot)).toEqual([
      { file: extraTextPath, tool: 'write_entries', problem: 'phase-not-reached' },
    ]);
  });

  /**
   * A text may name the tools of the capture contract before the server serves them, since the contract in
   * shared/capture.json is the one place that names them; a rename there reaches every text.
   * Simulates: flow 3, variation D (the status skill names `read_capture_status`).
   * @see build/test/TESTING.md#flow-3-tool-names
   */
  it("accepts the capture contract's tools before the server serves them", async () => {
    const { toolNamesCheck } = await stepLoad<ToolNamesCheckModule>('toolNamesCheck');
    const copyRoot = await repoCopy();
    await writeFile(join(copyRoot, extraTextPath), 'Check it with `read_capture_status`, through `exec_read_tool`.\n');

    expect(await toolNamesCheck(copyRoot)).toEqual([]);
  });

  /**
   * Teamlib lists only its everyday tools, `find_tools` and the two runners (server PR 292, in shared/toolList.json);
   * a text may name them before the server serves them.
   * Simulates: flow 3, variation E (a skill says how to reach the other tools).
   * @see build/test/TESTING.md#flow-3-tool-names
   */
  it('accepts the discovery tools before the server serves them', async () => {
    const { toolNamesCheck } = await stepLoad<ToolNamesCheckModule>('toolNamesCheck');
    const copyRoot = await repoCopy();
    await writeFile(join(copyRoot, extraTextPath), 'Find it with `find_tools`, then run it with `exec_read_tool` or `exec_write_tool`.\n');

    expect(await toolNamesCheck(copyRoot)).toEqual([]);
  });

  /**
   * A hidden tool is not in the agent's tool list, so a text the agent reads (a built skill, the generic SETUP.md)
   * that names one must also name its runner; otherwise the agent looks for a tool it does not have.
   * Eval graders and READMEs name tools for people, so they are not held to this.
   * Simulates: flow 3, variation F (a skill says `list_members` and nothing about `exec_read_tool`).
   * @see build/test/TESTING.md#flow-3-tool-names
   */
  it('refuses a hidden tool named without the way to run it', async () => {
    const { toolNamesCheck } = await stepLoad<ToolNamesCheckModule>('toolNamesCheck');
    const copyRoot = await repoCopy();
    await mkdir(join(copyRoot, 'platforms/claude/skills/extra'), { recursive: true });
    await writeFile(join(copyRoot, extraSkillPath), 'Name the member with `list_members`.\n');

    expect(await toolNamesCheck(copyRoot)).toEqual([{ file: extraSkillPath, tool: 'list_members', problem: 'hidden-without-run' }]);
  });

  /**
   * Each hidden tool has one runner: `exec_read_tool` for a tool the server marks read only, `exec_write_tool` for
   * the rest, and the other refuses it (server PR 292). A skill that names a read tool only with the write runner
   * sends the agent to a runner that refuses.
   * Simulates: flow 3, variation G (a skill runs `read_capture_status` through `exec_write_tool`).
   * @see build/test/TESTING.md#flow-3-tool-names
   */
  it('refuses a read tool named with the write runner', async () => {
    const { toolNamesCheck } = await stepLoad<ToolNamesCheckModule>('toolNamesCheck');
    const copyRoot = await repoCopy();
    await mkdir(join(copyRoot, 'platforms/claude/skills/extra'), { recursive: true });
    await writeFile(join(copyRoot, extraSkillPath), 'Check it with `read_capture_status` through `exec_write_tool`.\n');

    expect(await toolNamesCheck(copyRoot)).toEqual([{ file: extraSkillPath, tool: 'read_capture_status', problem: 'hidden-without-run' }]);
  });

  /**
   * `write_facts` is hidden and not served yet (lean MCP design, PR 273, assumed in shared/toolList.json): a skill
   * may name it with `exec_write_tool`, the way to reach a tool that changes data.
   * Simulates: flow 3, variation I (the librarian sends facts with `write_facts` through `exec_write_tool`).
   * @see build/test/TESTING.md#flow-3-tool-names
   */
  it('accepts the facts tool, named with exec_write_tool', async () => {
    const { toolNamesCheck } = await stepLoad<ToolNamesCheckModule>('toolNamesCheck');
    const copyRoot = await repoCopy();
    await mkdir(join(copyRoot, 'platforms/claude/skills/extra'), { recursive: true });
    await writeFile(join(copyRoot, extraSkillPath), 'Send the facts with `write_facts` through `exec_write_tool`.\n');

    expect(await toolNamesCheck(copyRoot)).toEqual([]);
  });

  /**
   * Only `save_turn` of the capture contract is listed; the eight capture tools, `annotate_session` included, stay
   * hidden and are reached through the runners (Vitali, 2026-12-10).
   * Simulates: flow 3, variation H (the server adds `annotate_session`, hidden like the other capture tools).
   * @see build/test/TESTING.md#flow-3-tool-names
   */
  it('lists save_turn and keeps every other capture contract tool hidden', async () => {
    const contract = await jsonRead<CaptureContract>(captureContractPath);
    const toolList = await jsonRead<ToolListSplit>(toolListPath);
    const listed = Object.values(contract.tools).filter((tool) => toolList.loaded.includes(tool));

    expect([toolList.loaded.includes(contract.tool), Object.values(contract.tools).length, listed]).toEqual([true, 8, []]);
  });

  /**
   * The capture contract says what each of its hidden tools takes, matching the server's input schemas (PR 291's
   * head): the skills pass them through a runner as `arguments`.
   * Simulates: flow 3, variation H (a skill runs `read_capture_status` with no arguments).
   * @see build/test/TESTING.md#flow-3-tool-names
   */
  it('gives the arguments of every hidden capture tool', async () => {
    const contract = await jsonRead<CaptureContract>(captureContractPath);

    expect(Object.values(contract.tools).filter((tool) => contract.toolArguments[tool] === undefined)).toEqual([]);
  });
});
