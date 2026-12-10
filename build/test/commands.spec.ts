import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { captureContractPath, capturePluginName, claudePluginPath, commandNames, repoRoot, setupSkillPath, skillPath } from './constants.ts';
import { jsonRead } from './jsonRead.ts';
import { skillRead } from './skillRead.ts';
import type { CaptureContract } from './types.ts';

// Flow 9 (setup and commands), the commands: TESTING.md#flow-9-setup-and-commands. Each command is a skill the
// member runs as /teamlib:<name>. Pause stops capture on this machine first, then on the server as a backstop.
// The commands are built.

describe('commands', () => {
  /**
   * The member has setup, search, status, help, pause and resume, each as /teamlib:<name>.
   * Simulates: flow 9, commands (the member types /teamlib: and sees the list).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('ships setup, search, status, help, pause and resume as commands', async () => {
    const skills = await readdir(join(repoRoot, claudePluginPath, 'skills'));

    expect(commandNames.filter((name) => !skills.includes(name))).toEqual([]);
  });

  /**
   * Pause disables the capture plugin on this machine, so its hooks stop and nothing leaves the machine once
   * plugins reload, and pauses capture on the server, which drops what an open session still sends.
   * Simulates: flow 9, pause (the member runs /teamlib:pause).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('pauses capture on this machine and on the server', async () => {
    const contract = await jsonRead<CaptureContract>(captureContractPath);
    const { body } = await skillRead(skillPath('pause'));
    const steps = [`claude plugin disable ${capturePluginName}@teamlib`, '/reload-plugins', `\`${contract.tools.pause}\``];

    expect(steps.filter((step) => !body.includes(step))).toEqual([]);
  });

  /**
   * The member learns exactly when capture stops: fully after /reload-plugins or in a new session, and until then
   * Teamlib discards whatever still arrives, so nothing is kept.
   * Simulates: flow 9, step 7 (the pause command's report).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('says capture stops fully after a reload or a new session, and the server discards what arrives until then', async () => {
    const { body } = await skillRead(skillPath('pause'));
    const said = [/\/reload-plugins[^.]*new session/i.test(body), /until then[^.]*discard/i.test(body)];

    expect(said).toEqual([true, true]);
  });

  /**
   * Owners and admins of an organization can switch capture off for all of it; status reads that from the status
   * tool (`captureOn` false) and says so, so a member knows why nothing is captured although capture is on here.
   * Simulates: flow 9, status (the member's default organization has capture switched off).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('shows when owners or admins switched capture off for the organization', async () => {
    const { body } = await skillRead(skillPath('status'));

    expect([body.includes('`captureOn`'), /owners? (and|or) admins?[^.]*switch(ed)? capture off/i.test(body)]).toEqual([true, true]);
  });

  /**
   * The capture tools are hidden until `run_tool` ships (Vitali, 2026-12-10). Setup, status, pause and resume reach
   * them through `run_tool`; while it is missing they say plainly that this part is not available yet instead of
   * failing, and pause and resume still act on this machine.
   * Simulates: flow 9, variation B (a server without `run_tool`, as production is today).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('says plainly that the server part is not available yet while run_tool is missing', async () => {
    const paths = [setupSkillPath, skillPath('status'), skillPath('pause'), skillPath('resume')];
    const bodies = await Promise.all(paths.map(async (path) => (await skillRead(path)).body));
    const saying = bodies.map((body) => /`run_tool`[^.]*not[^.]*tool list[^]*not available yet/i.test(body));

    expect(saying).toEqual(paths.map(() => true));
  });
});
