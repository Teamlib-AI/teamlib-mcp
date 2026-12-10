import { describe, expect, it } from 'vitest';

import { captureContractPath, capturePluginName, setupSkillPath } from './constants.ts';
import { jsonRead } from './jsonRead.ts';
import { skillRead } from './skillRead.ts';
import type { CaptureContract } from './types.ts';

// Flow 9 (setup and commands), steps 2 to 6: TESTING.md#flow-9-setup-and-commands. Setup checks the sign-in with a
// real read, asks once which organization captured sessions go to, discloses capture before turning it on, offers
// the global instructions block and auto-update. Running it again changes nothing that works.

describe('setup skill', () => {
  /**
   * A working connection is proven by a real read that names the member and their organizations, not by the plugin
   * being installed.
   * Simulates: flow 9, step 2 (setup after the member signed in).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('checks the sign-in with a real read that names the member and their organizations', async () => {
    const { body } = await skillRead(setupSkillPath);
    const named = ['`list_organizations`', '`list_members`', '`isSelf`'].filter((part) => body.includes(part));

    expect(named).toEqual(['`list_organizations`', '`list_members`', '`isSelf`']);
  });

  /**
   * A member of several organizations picks once where captured sessions go; setup hands the choice to the server
   * with the resume tool, so every machine of the member captures to the same place.
   * Simulates: flow 9, step 3 (a member in a private and a team organization).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('asks once which organization captured sessions go to', async () => {
    const contract = await jsonRead<CaptureContract>(captureContractPath);
    const { body } = await skillRead(setupSkillPath);

    expect(body).toMatch(new RegExp(`more than one organization[^]*\`${contract.tools.resume}\`[^.]*\`orgId\``, 'i'));
  });

  /**
   * The member reads what capture sends and who can read it before setup turns capture on by enabling the capture
   * plugin, which the install line left off.
   * Simulates: flow 9, step 4 (disclosure, then enable).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('discloses what is captured and who can read it before capture starts', async () => {
    const { body } = await skillRead(setupSkillPath);
    const disclosure = body.search(/word for word[^.]*\.[^.]*every member of/i);
    const install = body.indexOf(`claude plugin enable ${capturePluginName}@teamlib`);

    expect([disclosure >= 0, install > disclosure]).toEqual([true, true]);
  });

  /**
   * The disclosure also says the working folder's path is sent so the project can be named, and that Teamlib keeps
   * only its last folder name (Vitali via the coordinator, 2026-12-09).
   * Simulates: flow 9, step 4 (disclosure).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('says the folder path is sent and only its last folder name is kept', async () => {
    const { body } = await skillRead(setupSkillPath);

    expect(/folder's path[^.]*sent[^.]*only the last folder name[^.]*kept/i.test(body)).toBe(true);
  });

  /**
   * The global instructions block is shown first and written only on the member's yes, between markers, so it can
   * be found and removed again.
   * Simulates: flow 9, step 5 (the member is offered the block).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('writes the global instructions block only on a yes, between markers', async () => {
    const { body } = await skillRead(setupSkillPath);
    const found = [/only on (?:a|their) yes/i.test(body), body.includes('<!-- teamlib:start -->'), body.includes('<!-- teamlib:end -->')];

    expect(found).toEqual([true, true, true]);
  });

  /**
   * Updates arrive by themselves once auto-update is on for the teamlib marketplace; where the member says no,
   * setup shows the one manual step instead.
   * Simulates: flow 9, step 6 (updates).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('turns on auto-update or shows the manual step', async () => {
    const { body } = await skillRead(setupSkillPath);
    const found = [/auto-update/i.test(body), body.includes('claude plugin marketplace update teamlib')];

    expect(found).toEqual([true, true]);
  });
});
