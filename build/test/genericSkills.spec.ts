import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';

import { skillsZip } from '../src/skillsZip.ts';
import { customInstructionsLine, genericSkillsPath, repoRoot, toolMirrorPath } from './constants.ts';
import { jsonRead } from './jsonRead.ts';

// Flow 11 (generic skills): TESTING.md#flow-11-generic-skills. Any other app (the Claude app, ChatGPT, Cursor and
// the rest) adds the server itself and then these skills, which INSTALL.md links. They are built.

/** Each skill's name and its SKILL.md in a built skills folder, as the agent or the person installs them. */
const skillsRead = async (skillsPath: string): Promise<[string, string][]> => {
  const names = (await readdir(join(repoRoot, skillsPath))).toSorted();
  return Promise.all(names.map(async (name) => [name, await readFile(join(repoRoot, skillsPath, name, 'SKILL.md'), 'utf8')] as [string, string]));
};

/** The generic skills, as a chat app's agent or the person installs them. */
const genericSkillsRead = (): Promise<[string, string][]> => skillsRead(genericSkillsPath);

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

  /**
   * A chat app and the Codex plugin directory package run no hooks, and Teamlib serves them no capture tools (server
   * PR 292: no plugin client header), so their skills say nothing of capture, checkpoints or hooks and name no tool
   * only the plugin is served: the agent never reports them as missing (founder's ChatGPT test, 2026-12-11,
   * TMLIB-146). The Claude and Codex plugins keep theirs.
   * Simulates: flow 11, step 4 (the member asks the status or help skill in a chat app or the directory package).
   * @see build/test/TESTING.md#flow-11-generic-skills
   */
  it.each([genericSkillsPath, 'platforms/codex-directory/skills'])('%s says nothing of capture, checkpoints or hooks, and names no plugin-only tool', async (skillsPath) => {
    const pluginOnly = (await jsonRead<{ tools: { name: string; pluginOnly?: boolean }[] }>(toolMirrorPath)).tools
      .filter((tool) => tool.pluginOnly === true)
      .map((tool) => tool.name);
    const mentions = (await skillsRead(skillsPath)).flatMap(([name, text]) =>
      [...text.matchAll(/captur\w*|checkpoints?|hooks?/gi)].map((match) => `${name}: ${match[0]}`).concat(pluginOnly.filter((tool) => text.includes(tool)).map((tool) => `${name}: ${tool}`)),
    );

    expect(mentions).toEqual([]);
  });

  /**
   * The status skill in a chat app gives the same custom-instructions line as the install guide and names the coming
   * browser extension, so a member who skipped it at install still learns how to make saving automatic; the plugins
   * save through their hooks and get no such hint.
   * Simulates: flow 11, step 6 (the member asks the status skill in ChatGPT).
   * @see build/test/TESTING.md#flow-11-generic-skills
   */
  it("status gives the install guide's custom-instructions line, and only in a chat app", async () => {
    const generic = await readFile(join(repoRoot, genericSkillsPath, 'status', 'SKILL.md'), 'utf8');
    const plugin = await readFile(join(repoRoot, 'platforms/claude/skills/status/SKILL.md'), 'utf8');

    expect([generic.includes(customInstructionsLine), generic.includes('browser extension, coming soon'), plugin.includes(customInstructionsLine)]).toEqual([true, true, false]);
  });

  /**
   * Each skill uploads to a chat app as it is: its frontmatter holds only a name and a description, and the
   * description fits the Claude app's 200 characters, so the upload is not refused and no slash-command-only switch
   * hides the skill from the model.
   * Simulates: flow 11, step 5 (the person uploads a skill zip in the Claude app or ChatGPT).
   * @see build/test/TESTING.md#flow-11-generic-skills
   */
  it('keeps each skill uploadable: a name and a short description, nothing else', async () => {
    const unfit = (await genericSkillsRead()).filter(([name, text]) => {
      const keys = [...(/^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? '').matchAll(/^([a-z-]+):/gm)].map((match) => match[1]);
      const description = /^description: (.*)$/m.exec(text)?.[1] ?? '';
      return keys.join() !== 'name,description' || !text.includes(`name: ${name}\n`) || description.length > 200;
    });

    expect(unfit.map(([name]) => name)).toEqual([]);
  });

  /**
   * The download holds one zip per skill, each with only that skill's folder named as the skill (the form the Claude
   * app and ChatGPT upload), and the bundle the install guide links holds them all.
   * Simulates: flow 11, step 5 (the workflow zips the skills; the person downloads the bundle).
   * @see build/test/TESTING.md#flow-11-generic-skills
   */
  it('zips each skill in its own folder, and bundles the zips', async () => {
    const zips = await skillsZip(repoRoot);
    const skills = (await genericSkillsRead()).map(([name]) => name);
    const folders = skills.map((name) => [...new Set(Object.keys(unzipSync(zips.get(`teamlib-${name}.zip`)!)).map((path) => path.split('/')[0]))]);
    const bundled = Object.keys(unzipSync(zips.get('teamlib-skills.zip')!)).toSorted();

    expect([folders, bundled]).toEqual([skills.map((name) => [name]), skills.map((name) => `teamlib-${name}.zip`)]);
  });
});
