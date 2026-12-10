import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { captureContractPath, genericSetupPath, genericSkillsPath, installGuidePath, mcpUrl, repoRoot } from './constants.ts';
import { jsonRead } from './jsonRead.ts';
import type { CaptureContract } from './types.ts';

// Flow 11 (generic entry point): TESTING.md#flow-11-generic-entry-point. One instruction file any other agent can
// follow end to end, built from the shared texts. `it.fails` until it is built.

/** The generic instruction file. */
const setupRead = (): Promise<string> => readFile(join(repoRoot, genericSetupPath), 'utf8');

describe('generic entry point', () => {
  /**
   * The agent adds Teamlib's endpoint with OAuth sign-in and never a token or header.
   * Simulates: flow 11, steps 1 and 2.
   * @see build/test/TESTING.md#flow-11-generic-entry-point
   */
  it.fails('adds the MCP endpoint with OAuth sign-in and no token', async () => {
    const setup = await setupRead();

    expect([setup.includes(mcpUrl), /OAuth/.test(setup), /never[^.]*(token|Authorization)/i.test(setup)]).toEqual([true, true, true]);
  });

  /**
   * The skills come built for any agent, with plain tool names, and the file says where they are.
   * Simulates: flow 11, step 3.
   * @see build/test/TESTING.md#flow-11-generic-entry-point
   */
  it.fails('installs the skills, built with plain tool names', async () => {
    const setup = await setupRead();
    const skills = await readdir(join(repoRoot, genericSkillsPath));
    const texts = await Promise.all(skills.map((name) => readFile(join(repoRoot, genericSkillsPath, name, 'SKILL.md'), 'utf8')));

    expect([setup.includes(genericSkillsPath), skills.includes('librarian'), texts.some((text) => text.includes('mcp__'))]).toEqual([
      true,
      true,
      false,
    ]);
  });

  /**
   * Capture hooks are set up only where the agent's tool has MCP-tool hooks, after the disclosure, with the
   * contract's tool and arguments.
   * Simulates: flow 11, step 4.
   * @see build/test/TESTING.md#flow-11-generic-entry-point
   */
  it.fails('sets up capture hooks only after the disclosure, with the contract arguments', async () => {
    const contract = await jsonRead<CaptureContract>(captureContractPath);
    const setup = await setupRead();
    const disclosure = setup.search(/word for word[^.]*\.[^.]*every member of/i);
    const hook = setup.indexOf(`\`${contract.tool}\``, disclosure);
    const argumentsNamed = ['toolSessionId', 'toolTurnId', 'part', 'text', 'agentTool'].every((name) => setup.includes(`\`${name}\``));

    expect([disclosure >= 0, hook > disclosure, argumentsNamed]).toEqual([true, true, true]);
  });

  /**
   * The global instructions block is offered, shown first and written only on a yes, between markers.
   * Simulates: flow 11, step 5.
   * @see build/test/TESTING.md#flow-11-generic-entry-point
   */
  it.fails('offers the global instructions block only on a yes, between markers', async () => {
    const setup = await setupRead();

    expect([/only on (?:a|their) yes/i.test(setup), setup.includes('<!-- teamlib:start -->')]).toEqual([true, true]);
  });

  /**
   * The last step proves the sign-in with a real read that names the member.
   * Simulates: flow 11, step 6.
   * @see build/test/TESTING.md#flow-11-generic-entry-point
   */
  it.fails('finishes with a sign-in check that names the member', async () => {
    const setup = await setupRead();
    const last = setup.slice(setup.lastIndexOf('\n## '));

    expect(['`list_organizations`', '`list_members`', '`isSelf`'].filter((part) => !last.includes(part))).toEqual([]);
  });

  /**
   * INSTALL.md points other agents at this file, with the line a person pastes into their agent.
   * Simulates: flow 11, step 0 (a person reads the guide).
   * @see build/test/TESTING.md#flow-11-generic-entry-point
   */
  it.fails('is linked from INSTALL.md', async () => {
    const guide = await readFile(join(repoRoot, installGuidePath), 'utf8');

    expect(guide).toContain(genericSetupPath);
  });
});
