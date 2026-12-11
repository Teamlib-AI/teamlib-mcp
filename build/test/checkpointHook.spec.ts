import { describe, expect, it } from 'vitest';

import { captureContractPath, claudeManifestPath, claudeSignInSteps, toolListPath } from './constants.ts';
import { hookPlaceMake, hookRun } from './hookRun.ts';
import { jsonRead } from './jsonRead.ts';
import type { CaptureContract, PluginManifest, ToolListSplit } from './types.ts';

// Flow 7 (checkpoint): TESTING.md#flow-7-checkpoint. On by default: every 15 member messages the Stop hook asks once
// for this session's note entry and the decision and rule entries, with facts and links to the turns, then lets the
// turn end; it never loops. A hook holds no Teamlib token, so it can only ask. The checkpoint hook is built.

/** The Stop input of a turn that a stop hook did not continue. */
const firstStop = { stop_hook_active: false, last_assistant_message: 'Done: the deploy script now runs on Tuesdays.' };

describe('checkpoint hook', () => {
  /**
   * The checkpoint is a plugin option that starts on, every 15 messages, so entries keep up with the turns without
   * the member doing anything; both values show in /config.
   * Simulates: flow 7, step 1 (a member installs the plugin and changes nothing).
   * @see build/test/TESTING.md#flow-7-checkpoint
   */
  it('is on by default, every 15 messages', async () => {
    const { userConfig } = await jsonRead<PluginManifest>(claudeManifestPath);

    expect([userConfig?.checkpoint?.default, userConfig?.checkpoint_interval?.default]).toEqual([true, 15]);
  });

  /**
   * With the option switched off, a finished turn just ends.
   * Simulates: flow 7, step 1 (Stop with the checkpoint off).
   * @see build/test/TESTING.md#flow-7-checkpoint
   */
  it('lets the turn end while it is switched off', async () => {
    const { stopAsk } = await hookRun('Stop', firstStop, { checkpoint: 'false', checkpoint_interval: '1' });

    expect(stopAsk).toBeNull();
  });

  /**
   * At the interval the hook asks for this session's note and the decision and rule entries, written with
   * `write_entry` and linked to the turns they came from with the contract's link tool, which Teamlib does not list,
   * so the ask says to run it through `exec_write_tool`.
   * Simulates: flow 7, step 2 (the Nth Stop with the checkpoint on).
   * @see build/test/TESTING.md#flow-7-checkpoint
   */
  it('asks for the session note and decision entries at the interval', async () => {
    const contract = await jsonRead<CaptureContract>(captureContractPath);
    const { stopAsk } = await hookRun('Stop', firstStop, { checkpoint: 'true', checkpoint_interval: '1' });
    const asked = ['session note', 'write_entry', contract.tools.link, 'exec_write_tool'].filter((part) => stopAsk?.includes(part));

    expect(asked).toEqual(['session note', 'write_entry', contract.tools.link, 'exec_write_tool']);
  });

  /**
   * The checkpoint asks for the facts after the entries: `write_entry` first, then the facts tool for each entry,
   * which Teamlib does not list (lean MCP design, PR 273).
   * Simulates: flow 7, step 2 (the Nth Stop after a decision came up).
   * @see build/test/TESTING.md#flow-7-checkpoint
   */
  it('asks for the facts after the entry, with the facts tool', async () => {
    const toolList = await jsonRead<ToolListSplit>(toolListPath);
    const { stopAsk } = await hookRun('Stop', firstStop, { checkpoint: 'true', checkpoint_interval: '1' });
    const at = (part: string): number => stopAsk?.indexOf(part) ?? -1;

    expect([at('write_entry') >= 0, at(toolList.facts) > at('write_entry')]).toEqual([true, true]);
  });

  /**
   * The checkpoint also says the session can carry its project and labels, set with the contract's annotate tool,
   * so the member's sessions can be found by them later (server TMLIB-122, reworked).
   * Simulates: flow 7, step 2 (the Nth Stop in a session about one project).
   * @see build/test/TESTING.md#flow-7-checkpoint
   */
  it('offers to label the session at the interval', async () => {
    const contract = await jsonRead<CaptureContract>(captureContractPath);
    const { stopAsk } = await hookRun('Stop', firstStop, { checkpoint: 'true', checkpoint_interval: '1' });

    expect(stopAsk).toContain(contract.tools.sessionAnnotate);
  });

  /**
   * After the ask, the turn the hook continued must end: no second ask, no loop.
   * Simulates: flow 7, step 3 (Stop with stop_hook_active true).
   * @see build/test/TESTING.md#flow-7-checkpoint
   * @see https://code.claude.com/docs/en/hooks
   */
  it('asks only once, never in a loop', async () => {
    const continued = { ...firstStop, stop_hook_active: true };
    const { stopAsk } = await hookRun('Stop', continued, { checkpoint: 'true', checkpoint_interval: '1' });

    expect(stopAsk).toBeNull();
  });

  /**
   * Before the interval is reached the hook stays quiet: one ask per N messages, not one per turn.
   * Simulates: flow 7, variation A (the first of two messages with an interval of 2).
   * @see build/test/TESTING.md#flow-7-checkpoint
   */
  it('stays quiet before the interval is reached', async () => {
    const place = await hookPlaceMake();
    const { stopAsk } = await hookRun('Stop', firstStop, { checkpoint: 'true', checkpoint_interval: '2' }, place);

    expect(stopAsk).toBeNull();
  });

  /**
   * The checkpoint's ask works with whichever Teamlib tools the session has: a claude.ai Teamlib connector under its
   * own names when the plugin's server is not signed in, and with none at all one line to the member about the
   * plugin's one-time sign-in (dogfood, 2026-12-10: the ask named only the plugin's tools).
   * Simulates: flow 7, variation B (the Nth Stop while the plugin's server is not signed in).
   * @see build/test/TESTING.md#flow-7-checkpoint
   */
  it('works with other Teamlib tools, else asks for the one-time sign-in', async () => {
    const { stopAsk } = await hookRun('Stop', firstStop, { checkpoint: 'true', checkpoint_interval: '1' });
    const said = [/claude\.ai/i.test(stopAsk ?? ''), /no Teamlib tools/i.test(stopAsk ?? ''), ...claudeSignInSteps.map((step) => stopAsk?.includes(step))];

    expect(said).toEqual([true, true, ...claudeSignInSteps.map(() => true)]);
  });
});
