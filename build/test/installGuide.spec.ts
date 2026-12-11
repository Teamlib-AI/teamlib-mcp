import { access, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { claudeInstallLine, codexInstallLine, genericSkillsPath, installGuidePath, mcpUrl, repoRoot } from './constants.ts';

// Flow 1 (install), the guide: TESTING.md#flow-1-install-claude. INSTALL.md is the one place with install steps, and
// an agent follows it from the one line a person pastes (founder's fresh-install test, 2026-12-11, TMLIB-146).

/** The guide as a person or an agent reads it. */
const guideRead = (): Promise<string> => readFile(join(repoRoot, installGuidePath), 'utf8');

describe('install guide', () => {
  /**
   * The guide opens with the line a person pastes into any agent, and every section that line names exists, so the
   * agent never looks for steps that are not there (the cause of the failed fresh install).
   * Simulates: flow 1, step 0 (a person pastes the line into the Claude app or ChatGPT).
   * @see build/test/TESTING.md#flow-1-install-claude
   */
  it('opens with the paste line, and every section it names exists', async () => {
    const guide = await guideRead();
    const pasteLine = /```text\n(.+)\n```/.exec(guide)?.[1] ?? '';
    const named = [...pasteLine.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
    const headings = [...guide.matchAll(/^#+ (.+)$/gm)].map((match) => match[1]);

    expect([guide.indexOf(pasteLine) < guide.indexOf('\n## '), pasteLine.includes(installGuidePath), named.filter((name) => !headings.includes(name))]).toEqual([
      true,
      true,
      [],
    ]);
  });

  /**
   * The Claude Code line in the guide is the very line the install and capture tests run.
   * Simulates: flow 1, step 2 (the agent runs the guide's Claude Code step).
   * @see build/test/TESTING.md#flow-1-install-claude
   */
  it('gives the Claude Code install line', async () => {
    expect(await guideRead()).toContain(claudeInstallLine);
  });

  /**
   * The Codex line in the guide is the one the Codex install and capture tests run, sign-in included.
   * Simulates: flow 10, step 2 (the agent runs the guide's Codex step).
   * @see build/test/TESTING.md#flow-10-codex
   */
  it('gives the Codex install line, with the sign-in right after', async () => {
    expect(await guideRead()).toContain(codexInstallLine);
  });

  /**
   * Any other app gets the server's URL to add as a custom connector and a link to the generic skills, which exist.
   * Simulates: flow 11 (the agent in the Claude app or ChatGPT follows "Any other app").
   * @see build/test/TESTING.md#flow-11-generic-skills
   */
  it('gives any other app the server URL and a link to skills that exist', async () => {
    const guide = await guideRead();
    const skillsLink = `https://github.com/Teamlib-AI/teamlib-mcp/tree/main/${genericSkillsPath}`;
    const present = await access(join(repoRoot, genericSkillsPath, 'librarian', 'SKILL.md')).then(() => true, () => false);

    expect([guide.includes(mcpUrl), guide.includes(skillsLink), present]).toEqual([true, true, true]);
  });

  /**
   * The guide asks nothing and offers no choices: it names no organizations, libraries, teams, sessions, turns,
   * entries, capture or pause (founder, 2026-12-11: install, sign in, done).
   * Simulates: flow 1, step 0 (an agent follows the guide without a question to the person).
   * @see build/test/TESTING.md#flow-1-install-claude
   */
  it('asks nothing and names no product concepts', async () => {
    const words = (await guideRead()).match(/\b(?:organi[sz]ations?|librar(?:y|ies)|teams?|sessions?|turns?|entries|captur\w*|pause\w*|optional)\b/gi);

    expect(words).toEqual(null);
  });

  /**
   * Teamlib states no retention period or limit for now (Vitali, 2026-12-10: no limits; raw turns kept with no stated
   * expiry): no text a member or their agent reads names one. The server's own field name `versionRetention`, quoted
   * in the working-with-entries skill, is a field, not a stated period.
   * Simulates: flow 1, step 2 and flow 9, step 4 (the member reads the guide, the agent reads the skills).
   * @see build/test/TESTING.md#flow-1-install-claude
   */
  it('states no retention period or limit anywhere a member or agent reads', async () => {
    const files = [installGuidePath, 'shared/hooks/texts.json'];
    for (const root of ['shared/skills', 'platforms']) {
      const entries = await readdir(join(repoRoot, root), { recursive: true });
      files.push(...entries.filter((entry) => entry.endsWith('.md') && !entry.includes('evals')).map((entry) => join(root, entry)));
    }
    const stating = [];
    for (const file of files) if (/\b\d+ months\b|plan limit|\bretention|rate limit/i.test(await readFile(join(repoRoot, file), 'utf8'))) stating.push(file);

    expect(stating).toEqual([]);
  });
});
