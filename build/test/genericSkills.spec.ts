import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { genericSkillsPath, repoRoot } from './constants.ts';

// Flow 11 (generic skills): TESTING.md#flow-11-generic-skills. Any other app (the Claude app, ChatGPT, Cursor and
// the rest) adds the server itself and then these skills, which INSTALL.md links. They are built.

describe('generic skills', () => {
  /**
   * The skills come built for any app, with plain tool names, and include the librarian and the list of tools
   * the runners run; setup is left out, since INSTALL.md does that part.
   * Simulates: flow 11, step 3 (the agent installs the skills from the linked folder).
   * @see build/test/TESTING.md#flow-11-generic-skills
   */
  it('ships the librarian and working-with-entries, with plain tool names', async () => {
    const skills = (await readdir(join(repoRoot, genericSkillsPath))).toSorted();
    const texts = await Promise.all(skills.map((name) => readFile(join(repoRoot, genericSkillsPath, name, 'SKILL.md'), 'utf8')));

    expect([skills, texts.some((text) => text.includes('mcp__'))]).toEqual([['help', 'librarian', 'search', 'status', 'working-with-entries'], false]);
  });

  /**
   * An app that adds the server itself connects without the plugin's client header, so Teamlib does not offer it the
   * capture tools (server PR 292): its list of hidden tools leaves them out, and names each tool's runner.
   * Simulates: flow 11, step 4 (the agent runs a hidden tool from the working-with-entries list).
   * @see build/test/TESTING.md#flow-11-generic-skills
   */
  it('lists the hidden tools without the capture tools, each with its runner', async () => {
    const text = await readFile(join(repoRoot, genericSkillsPath, 'working-with-entries', 'SKILL.md'), 'utf8');
    const listed = [...text.matchAll(/^- `([a-z_]+)` \(through `(exec_read_tool|exec_write_tool)`\)/gm)].map((match) => [match[1], match[2]]);

    expect([listed.some(([tool]) => tool === 'read_session'), listed.find(([tool]) => tool === 'list_members'), listed.find(([tool]) => tool === 'create_library')]).toEqual([
      false,
      ['list_members', 'exec_read_tool'],
      ['create_library', 'exec_write_tool'],
    ]);
  });
});
