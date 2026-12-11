import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { genericSkillsPath, repoRoot } from './constants.ts';

// Flow 11 (generic skills): TESTING.md#flow-11-generic-skills. Any other app (the Claude app, ChatGPT, Cursor and
// the rest) adds the server itself and then these skills, which INSTALL.md links. They are built.

describe('generic skills', () => {
  /**
   * The skills come built for any app, with plain tool names, and include the librarian and the list of tools
   * `run_tool` runs; setup is left out, since INSTALL.md does that part.
   * Simulates: flow 11, step 3 (the agent installs the skills from the linked folder).
   * @see build/test/TESTING.md#flow-11-generic-skills
   */
  it('ships the librarian and working-with-entries, with plain tool names', async () => {
    const skills = (await readdir(join(repoRoot, genericSkillsPath))).toSorted();
    const texts = await Promise.all(skills.map((name) => readFile(join(repoRoot, genericSkillsPath, name, 'SKILL.md'), 'utf8')));

    expect([skills, texts.some((text) => text.includes('mcp__'))]).toEqual([['help', 'librarian', 'search', 'status', 'working-with-entries'], false]);
  });
});
