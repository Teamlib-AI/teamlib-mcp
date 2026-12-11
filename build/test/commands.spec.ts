import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { claudePluginPath, commandNames, repoRoot, setupSkillPath, skillPath } from './constants.ts';
import { skillRead } from './skillRead.ts';

// Flow 9 (setup and commands), the commands: TESTING.md#flow-9-setup-and-commands. Each command is a skill the
// member runs as /teamlib:<name>. There is no pause or resume (2026-12-11): capture runs while the plugin is installed.

describe('commands', () => {
  /**
   * The member has setup, search, status and help, each as /teamlib:<name>, and no pause or resume.
   * Simulates: flow 9, commands (the member types /teamlib: and sees the list).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('ships setup, search, status and help as commands, and no pause or resume', async () => {
    const skills = await readdir(join(repoRoot, claudePluginPath, 'skills'));

    expect([commandNames.filter((name) => !skills.includes(name)), skills.filter((name) => ['pause', 'resume'].includes(name))]).toEqual([[], []]);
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
   * The capture tools are hidden (Vitali, 2026-12-10). Setup and status reach `read_capture_status` through
   * `exec_read_tool` (server PR 292); while it is missing they say plainly that this part is not available yet
   * instead of failing.
   * Simulates: flow 9, variation B (a server without `exec_read_tool`, as production is today).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('says plainly that the server part is not available yet while exec_read_tool is missing', async () => {
    const paths = [setupSkillPath, skillPath('status')];
    const bodies = await Promise.all(paths.map(async (path) => (await skillRead(path)).body));
    const saying = bodies.map((body) => /`exec_read_tool`[^.]*tool list[^]*not available yet/i.test(body));

    expect(saying).toEqual(paths.map(() => true));
  });
});
