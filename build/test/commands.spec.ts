import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { captureContractPath, capturePluginName, claudePluginPath, commandNames, repoRoot, skillPath } from './constants.ts';
import { jsonRead } from './jsonRead.ts';
import { skillRead } from './skillRead.ts';
import type { CaptureContract } from './types.ts';

// Flow 9 (setup and commands), the commands: TESTING.md#flow-9-setup-and-commands. Each command is a skill the
// member runs as /teamlib:<name>. Pause stops capture on this machine first, then on the server as a backstop.
// `it.fails` until the commands are built.

describe('commands', () => {
  /**
   * The member has setup, search, status, help, pause and resume, each as /teamlib:<name>.
   * Simulates: flow 9, commands (the member types /teamlib: and sees the list).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it.fails('ships setup, search, status, help, pause and resume as commands', async () => {
    const skills = await readdir(join(repoRoot, claudePluginPath, 'skills'));

    expect(commandNames.filter((name) => !skills.includes(name))).toEqual([]);
  });

  /**
   * Pause disables the capture plugin on this machine, so its hooks stop and nothing leaves the machine once
   * plugins reload, and pauses capture on the server, which drops what an open session still sends.
   * Simulates: flow 9, pause (the member runs /teamlib:pause).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it.fails('pauses capture on this machine and on the server', async () => {
    const contract = await jsonRead<CaptureContract>(captureContractPath);
    const { body } = await skillRead(skillPath('pause'));
    const steps = [`claude plugin disable ${capturePluginName}@teamlib`, '/reload-plugins', `\`${contract.tools.pause}\``];

    expect(steps.filter((step) => !body.includes(step))).toEqual([]);
  });
});
