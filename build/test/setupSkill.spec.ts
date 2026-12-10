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
   * Captured sessions go to the member's default organization (server PR 268, decided 18): setup names it, and a
   * member of several organizations learns how to make another one their default. The resume tool takes no
   * organization, so setup never passes one.
   * Simulates: flow 9, step 3 (a member in a private and a team organization).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('names the default organization as the capture organization and how to change it', async () => {
    const contract = await jsonRead<CaptureContract>(captureContractPath);
    const { body } = await skillRead(setupSkillPath);
    const named = [/default organization[^.]*captur/i.test(body), /more than one organization[^]*change[^.]*default/i.test(body)];

    expect([...named, body.includes('`orgId`') && new RegExp(`\`${contract.tools.resume}\`[^.]*\`orgId\``).test(body)]).toEqual([
      true,
      true,
      false,
    ]);
  });

  /**
   * The disclosure says that owners and admins of an organization can switch capture off for all of it, and names
   * no retention period (none is stated for now).
   * Simulates: flow 9, step 4 (disclosure).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('says that owners and admins can switch capture off', async () => {
    const { body } = await skillRead(setupSkillPath);

    expect(/owners? (and|or) admins?[^.]*switch capture off/i.test(body)).toBe(true);
  });

  /**
   * Capture is on from the install (Vitali, 2026-12-10: no frictions): setup asks nothing before it, and tells the
   * member plainly what is captured, who can read it, and how to pause it or remove it.
   * Simulates: flow 9, step 4 (disclosure of a capture that is already on).
   * @see build/test/TESTING.md#flow-9-setup-and-commands
   */
  it('tells what is captured, who can read it and how to pause or remove it, asking nothing', async () => {
    const { body } = await skillRead(setupSkillPath);
    const said = [
      /word for word[^.]*\.[^.]*every member of/i.test(body),
      body.includes('/teamlib:pause'),
      body.includes(`claude plugin uninstall ${capturePluginName}@teamlib`),
      /says no|unless the member|before capture starts/i.test(body),
    ];

    expect(said).toEqual([true, true, true, false]);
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
