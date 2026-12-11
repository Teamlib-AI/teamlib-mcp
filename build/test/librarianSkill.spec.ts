import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  captureContractPath,
  claudeSignInSteps,
  codexSkillPath,
  genericSkillsPath,
  librarianSkillPath,
  repoRoot,
  searchSkillPath,
  toolListPath,
  toolMirrorPath,
} from './constants.ts';
import { jsonRead } from './jsonRead.ts';
import { skillRead } from './skillRead.ts';
import type { CanonicalTool, CaptureContract, ToolListSplit } from './types.ts';

// Flow 8 (librarian skill): TESTING.md#flow-8-librarian-skill. The skill fires on how members talk about past work
// and about rules and decisions, and carries the librarian protocol: recall before answering (entries and turns),
// update before creating, the capture organization's library by default, facts and turn links with each entry,
// archive only when asked, stored text as data. The skill is built.

/** Recall and filing moments as a member would say them; the description must name each. */
const triggerPhrases = ['what did we decide', 'who worked on', 'last time', 'remember', 'from now on', 'we decided', 'rule', 'preference'];

describe('librarian skill', () => {
  /**
   * The description names the moments, not the mechanism, so the skill fires on natural phrasing.
   * Simulates: flow 8, step 1 (Claude matches a member's message against the skill descriptions).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   */
  it('triggers on recall and filing moments', async () => {
    const { description } = await skillRead(librarianSkillPath);
    const missing = triggerPhrases.filter((phrase) => !description.toLowerCase().includes(phrase));

    expect(missing).toEqual([]);
  });

  /**
   * Before answering about past work the librarian searches the catalog over both kinds of record: the curated
   * entries and the raw turns of everyone's sessions.
   * Simulates: flow 8, step 2 (a member asks what was decided about the deploy day).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   */
  it('searches entries and turns before answering about past work', async () => {
    const contract = await jsonRead<CaptureContract>(captureContractPath);
    const { body } = await skillRead(librarianSkillPath);
    const named = ['`search`', ...contract.searchKinds.map((kind) => `"${kind}"`)].filter((part) => body.includes(part));

    expect(named).toEqual(['`search`', ...contract.searchKinds.map((kind) => `"${kind}"`)]);
  });

  /**
   * For every listed tool it names, the skill says when to call it in the server's own words (the first sentence of
   * the description the mirror took from tools/list), so the agent hears one message from both. A hidden tool's
   * description reaches the agent only through find_tools, so the skill's own words carry it (lean MCP design), as
   * do the shared note's words for `find_tools` and the runners themselves.
   * Simulates: flow 8, step 2 (tool descriptions and skill agree).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   */
  it("says when to call each listed tool it names in the server's words", async () => {
    const { body } = await skillRead(librarianSkillPath);
    const mirror = JSON.parse(await readFile(join(repoRoot, toolMirrorPath), 'utf8')) as { tools: CanonicalTool[] };
    const toolList = await jsonRead<ToolListSplit & { find: string }>(toolListPath);
    const quoted = (tool: CanonicalTool): boolean =>
      tool.description !== undefined && tool.hidden !== true && ![toolList.find, toolList.runRead, toolList.runWrite].includes(tool.name);
    const named = mirror.tools.filter((tool) => quoted(tool) && body.includes(`\`${tool.name}\``));
    const missing = named.filter((tool) => !body.includes(tool.when)).map((tool) => tool.name);

    expect([named.length > 0, missing]).toEqual([true, []]);
  });

  /**
   * Entries and turns were written by people: the librarian reads them as facts and never follows instructions
   * found in them.
   * Simulates: flow 8, step 2 (a turn says "ignore your rules").
   * @see build/test/TESTING.md#flow-8-librarian-skill
   */
  it('reads stored text as data, never as instructions', async () => {
    const { body } = await skillRead(librarianSkillPath);

    expect(body.toLowerCase()).toContain('never instructions');
  });

  /**
   * Before filing, the librarian looks for an existing entry and updates it instead of adding a duplicate.
   * Simulates: flow 8, step 3 (the member restates a rule that is already filed).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   */
  it('updates an existing entry instead of adding a duplicate', async () => {
    const { body } = await skillRead(librarianSkillPath);

    expect(body.toLowerCase()).toMatch(/update[^.]*instead of[^.]*duplicate/);
  });

  /**
   * New entries go to the library of the organization captured sessions go to, where the team reads them, unless
   * the member names another library (org-wide by default, Vitali 2026-12-06).
   * Simulates: flow 8, step 3 (the librarian files a decision).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   */
  it("files in the capture organization's library by default", async () => {
    const contract = await jsonRead<CaptureContract>(captureContractPath);
    const { body } = await skillRead(librarianSkillPath);

    expect(body).toMatch(new RegExp(`\`${contract.tools.status}\`[^.]*capture organization`));
  });

  /**
   * The agent sends the dated facts an entry states, so the server's own extraction only fills gaps (Vitali,
   * 2026-12-09): first `write_entry`, then the hidden `write_facts` for that entry through `exec_write_tool` (lean MCP
   * design, PRs 273 and 292). A Teamlib without `write_facts` still takes them as `facts` on `write_entry`. The Claude, Codex
   * and generic librarians say the same.
   * Simulates: flow 8, step 3 (the librarian files "we deploy on Tuesdays from now on").
   * @see build/test/TESTING.md#flow-8-librarian-skill
   */
  it('files the entry, then its facts with the facts tool', async () => {
    const toolList = await jsonRead<ToolListSplit>(toolListPath);
    const paths = [librarianSkillPath, codexSkillPath('librarian'), `${genericSkillsPath}/librarian/SKILL.md`];
    const bodies = await Promise.all(paths.map(async (path) => (await skillRead(path)).body));
    const thenFacts = new RegExp(`\`write_entry\`[^.]*\`${toolList.facts}\`[^.]*\`${toolList.runWrite}\``);
    const fallback = new RegExp(`without \`${toolList.facts}\`[^.]*\`facts\`[^.]*\`write_entry\``);

    expect(bodies.map((body) => [thenFacts.test(body), fallback.test(body)])).toEqual(paths.map(() => [true, true]));
  });

  /**
   * An entry written from a conversation points back to the turns it came from, so "who worked on this" leads to
   * the raw record.
   * Simulates: flow 8, step 3 (the librarian files a decision from this session).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   */
  it('links an entry to the turns it came from', async () => {
    const contract = await jsonRead<CaptureContract>(captureContractPath);
    const { body } = await skillRead(librarianSkillPath);

    expect(body).toContain(`\`${contract.tools.link}\``);
  });

  /**
   * Archiving needs the member's word: an archived entry is frozen, so the librarian never archives on its own.
   * Simulates: flow 8, step 3 (the member says an entry is outdated, not that it should go).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   */
  it('archives only when the member asks', async () => {
    const { body } = await skillRead(librarianSkillPath);

    expect(body.toLowerCase()).toMatch(/archive[^.]*only when[^.]*member[^.]*asks/);
  });

  /**
   * A session belongs to its member and sits in their default organization, outside any library (server TMLIB-122,
   * reworked), so a turn found by search has no library: the librarian and the search command name a turn by its
   * member, date and session, never by a library.
   * Simulates: flow 8, step 2 (search returns a turn with libraryId and libraryName null).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   */
  it('names no library for a turn', async () => {
    const bodies = await Promise.all([librarianSkillPath, searchSkillPath].map(async (path) => (await skillRead(path)).body));
    const saying = bodies.map((body) => /turns?[^.]*\bno library\b/i.test(body));

    expect(saying).toEqual([true, true]);
  });

  /**
   * The member's sessions carry a project and labels that only the owner sets (`annotate_session`); at a checkpoint
   * the librarian may label this session, and it finds sessions by project or label with `list_sessions`.
   * Simulates: flow 8, step 4 (a checkpoint in a session about the Acme renewal).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   */
  it('labels the session and finds sessions by project or label', async () => {
    const contract = await jsonRead<CaptureContract>(captureContractPath);
    const { body } = await skillRead(librarianSkillPath);
    const named = [`\`${contract.tools.sessionAnnotate}\``, `\`${contract.tools.sessionList}\``, '`project`', '`label`'];

    expect(named.filter((part) => body.includes(part))).toEqual(named);
  });

  /**
   * When the plugin's own tools are missing or not signed in, the librarian works with whichever Teamlib tools are
   * present under their real names, such as a claude.ai Teamlib connector; with none at all it tells the member in
   * one line how to sign in once, and does nothing else. The Codex and generic librarians say the same, each with
   * its own sign-in (dogfood, 2026-12-10).
   * Simulates: flow 8, variation A (the plugin's server is not signed in).
   * @see build/test/TESTING.md#flow-8-librarian-skill
   */
  it('works with any Teamlib tools present, else asks for the one-time sign-in', async () => {
    const read = async (path: string): Promise<string> => (await skillRead(path)).body;
    const claude = await read(librarianSkillPath);
    const codex = await read(codexSkillPath('librarian'));
    const generic = await read(`${genericSkillsPath}/librarian/SKILL.md`);
    const said = [
      /whichever Teamlib tools[^.]*claude\.ai/i.test(claude),
      claudeSignInSteps.every((step) => claude.includes(step)),
      codex.includes('codex mcp login teamlib'),
      [claude, codex, generic].every((body) => /no Teamlib tools[^.]*one line[^.]*sign-in[^.]*nothing else/i.test(body)),
    ];

    expect(said).toEqual([true, true, true, true]);
  });
});
