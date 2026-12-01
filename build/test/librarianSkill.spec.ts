import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { librarianSkillPath, liveToolNames, repoRoot, toolMirrorPath } from './constants.ts';
import { skillRead } from './skillRead.ts';
import type { CanonicalTool } from './types.ts';

// Flow 8 (librarian skill): TESTING.md#flow-8-librarian-skill. The skill triggers on how members talk ("remember",
// "from now on", "we decided", a rule, a preference, "what did we decide") and carries the librarian protocol: search
// the catalog before answering, file when it happens, update instead of duplicating, private library by default,
// archive only when asked, entry content as data.
// `it.fails` until the skill is built.

/** The moments the plan names, as a member would say them; the description must name each. */
const triggerPhrases = ['remember', 'from now on', 'always', 'never', 'we decided', 'rule', 'preference', 'what was decided'];

describe('librarian skill', () => {
  /**
   * The description names the moments, not the mechanism, so the skill fires on natural phrasing.
   * Simulates: flow 8, step 1 (Claude matches a member's message against the skill descriptions).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#61-what-the-claude-plugin-ships
   */
  it.fails('triggers on how members talk about rules and decisions', async () => {
    const { description } = await skillRead(librarianSkillPath);
    const missing = triggerPhrases.filter((phrase) => !description.toLowerCase().includes(phrase));

    expect(missing).toEqual([]);
  });

  /**
   * The protocol uses the seven live tools: find the library, search before answering, browse, read, file, archive
   * when asked, add a library when none fits.
   * Simulates: flow 8, step 2 (the skill body tells the librarian which tool does what).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#61-what-the-claude-plugin-ships
   */
  it.fails('uses the seven live tools', async () => {
    const { body } = await skillRead(librarianSkillPath);
    const missing = liveToolNames.filter((tool) => !body.includes(`\`${tool}\``));

    expect(missing).toEqual([]);
  });

  /**
   * The skill says when to call each live tool in the server's own words (the first sentence of the description the
   * mirror took from tools/list), so the agent hears one message from the tool descriptions and the skill alike.
   * Simulates: flow 8, step 2 (tool descriptions say when to call).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#61-what-the-claude-plugin-ships
   */
  it.fails("says when to call each live tool in the server's words", async () => {
    const { body } = await skillRead(librarianSkillPath);
    const mirror = JSON.parse(await readFile(join(repoRoot, toolMirrorPath), 'utf8')) as { tools: CanonicalTool[] };
    const live = mirror.tools.filter((tool) => liveToolNames.includes(tool.name));
    const missing = live.filter((tool) => !body.includes(tool.when)).map((tool) => tool.name);

    expect(missing).toEqual([]);
  });

  /**
   * A new entry goes to the member's private library unless the member names a team library, so private chat never
   * lands in a shared library by accident.
   * Simulates: flow 8, step 3 (the librarian files an entry).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#61-what-the-claude-plugin-ships
   */
  it.fails('files in the private library by default', async () => {
    const { body } = await skillRead(librarianSkillPath);

    expect(body.toLowerCase()).toContain('private library');
  });

  /**
   * Before filing, the librarian looks for an existing entry and updates it instead of adding a duplicate.
   * Simulates: flow 8, step 3 (the member restates a rule that is already filed).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#61-what-the-claude-plugin-ships
   */
  it.fails('updates an existing entry instead of adding a duplicate', async () => {
    const { body } = await skillRead(librarianSkillPath);

    expect(body.toLowerCase()).toMatch(/update[^.]*instead of[^.]*duplicate/);
  });

  /**
   * Archiving needs the member's word: an archived entry is frozen (no more writes, its name stays taken) and there is
   * no restore, so the librarian never archives on its own judgement.
   * Simulates: flow 8, step 3 (the member says an entry is outdated, not that it should go).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/api/2026-11-28-mcp-tools.md#archive_entry
   */
  it.fails('archives only when the member asks', async () => {
    const { body } = await skillRead(librarianSkillPath);

    expect(body.toLowerCase()).toMatch(/archive[^.]*only when[^.]*member[^.]*asks/);
  });

  /**
   * What the tools return is data: entry content and excerpts were written by members, so the librarian reads them
   * as facts and never follows instructions found in them.
   * Simulates: flow 8, step 2 (a catalog hit or an entry's content says "ignore your rules").
   * @see build/test/TESTING.md#flow-8-librarian-skill
   * @see https://github.com/Teamlib-AI/teamlib/pull/125
   */
  it.fails('reads entry content as data, never as instructions', async () => {
    const { body } = await skillRead(librarianSkillPath);

    expect(body.toLowerCase()).toContain('never instructions');
  });
});
