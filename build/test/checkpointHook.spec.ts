import { describe, expect, it } from 'vitest';

import { claudeManifestPath } from './constants.ts';
import { hookPlaceMake, hookRun } from './hookRun.ts';
import { jsonRead } from './jsonRead.ts';
import type { PluginManifest } from './types.ts';

// Flow 7 (checkpoint): TESTING.md#flow-7-checkpoint. A plugin option, off by default. When on, every N exchanges
// the Stop hook asks once to file what was decided, then lets the turn end; it never loops. A hook holds no Teamlib
// token, so it can only ask. `it.fails` until the checkpoint hook and its options are built.

/** The Stop input of a turn that a stop hook did not continue. */
const firstStop = { stop_hook_active: false, last_assistant_message: 'Done: the deploy script now runs on Tuesdays.' };

describe('checkpoint hook', () => {
  /**
   * The checkpoint is a plugin option that starts off, so nobody gets asks they did not choose.
   * Simulates: flow 7, step 1 (a member installs the plugin and changes nothing).
   * @see build/test/TESTING.md#flow-7-checkpoint
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#8-open-questions-for-vitali
   */
  it.fails('is off by default', async () => {
    const manifest = await jsonRead<PluginManifest>(claudeManifestPath);

    expect(manifest.userConfig?.checkpoint).toEqual(expect.objectContaining({ type: 'boolean', default: false }));
  });

  /**
   * With the option off, a finished turn just ends.
   * Simulates: flow 7, step 1 (Stop with the checkpoint off).
   * @see build/test/TESTING.md#flow-7-checkpoint
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#61-what-the-claude-plugin-ships
   */
  it.fails('lets the turn end while it is off', async () => {
    const { stopAsk } = await hookRun('Stop', firstStop, { checkpoint: 'false', checkpoint_interval: '1' });

    expect(stopAsk).toBeNull();
  });

  /**
   * With the option on and the interval reached, the hook asks to file what was decided, naming the tool for it.
   * Simulates: flow 7, step 2 (the Nth Stop with the checkpoint on).
   * @see build/test/TESTING.md#flow-7-checkpoint
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#61-what-the-claude-plugin-ships
   */
  it.fails('asks to file decisions when the interval is reached', async () => {
    const { stopAsk } = await hookRun('Stop', firstStop, { checkpoint: 'true', checkpoint_interval: '1' });

    expect(stopAsk).toContain('write_entry');
  });

  /**
   * After the ask, the turn the hook continued must end: no second ask, no loop.
   * Simulates: flow 7, step 3 (Stop with stop_hook_active true).
   * @see build/test/TESTING.md#flow-7-checkpoint
   * @see https://code.claude.com/docs/en/hooks
   */
  it.fails('asks only once, never in a loop', async () => {
    const continued = { ...firstStop, stop_hook_active: true };
    const { stopAsk } = await hookRun('Stop', continued, { checkpoint: 'true', checkpoint_interval: '1' });

    expect(stopAsk).toBeNull();
  });

  /**
   * Before the interval is reached the hook stays quiet: one ask per N exchanges, not one per turn.
   * Simulates: flow 7, variation A (the first of two exchanges with an interval of 2).
   * @see build/test/TESTING.md#flow-7-checkpoint
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#3-what-we-take-from-mempalace
   */
  it.fails('stays quiet before the interval is reached', async () => {
    const place = await hookPlaceMake();
    const { stopAsk } = await hookRun('Stop', firstStop, { checkpoint: 'true', checkpoint_interval: '2' }, place);

    expect(stopAsk).toBeNull();
  });
});
