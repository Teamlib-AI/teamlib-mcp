import { describe, expect, it } from 'vitest';

import { hookRun } from './hookRun.ts';
import { ordersFind } from './ordersFind.ts';

// Flow 6 (prompt nudge): TESTING.md#flow-6-prompt-nudge. A prompt that states a rule or preference gets one factual
// sentence of context saying `write_entry` can keep it; other prompts get nothing. Local text match, no network.
// `it.fails` until the prompt hook is built.

describe('prompt hook', () => {
  /**
   * "Remember ..." is the clearest filing moment, and the nudge names the tool that keeps it.
   * Simulates: flow 6, steps 1 and 2 (the member asks Claude to remember a fact).
   * @see build/test/TESTING.md#flow-6-prompt-nudge
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#61-what-the-claude-plugin-ships
   */
  it.fails('nudges on "remember"', async () => {
    const { context } = await hookRun('UserPromptSubmit', { prompt: 'Remember that we deploy on Tuesdays.' });

    expect(context).toContain('write_entry');
  });

  /**
   * "From now on ..." states a lasting preference.
   * Simulates: flow 6, steps 1 and 2 (the member sets a preference for the future).
   * @see build/test/TESTING.md#flow-6-prompt-nudge
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#61-what-the-claude-plugin-ships
   */
  it.fails('nudges on "from now on"', async () => {
    const { context } = await hookRun('UserPromptSubmit', { prompt: 'From now on we use pnpm in this repo, not npm.' });

    expect(context).toContain('write_entry');
  });

  /**
   * A stated rule is worth filing even without the word "remember".
   * Simulates: flow 6, steps 1 and 2 (the member states a team rule).
   * @see build/test/TESTING.md#flow-6-prompt-nudge
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#61-what-the-claude-plugin-ships
   */
  it.fails('nudges on a stated rule', async () => {
    const { context } = await hookRun('UserPromptSubmit', { prompt: 'The rule is that every PR needs a test.' });

    expect(context).toContain('write_entry');
  });

  /**
   * An everyday coding request gets no nudge, so Teamlib stays out of work that has nothing to file.
   * Simulates: flow 6, variation A (restraint).
   * @see build/test/TESTING.md#flow-6-prompt-nudge
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#63-how-we-measure-it
   */
  it.fails('stays quiet on an everyday request', async () => {
    const result = await hookRun('UserPromptSubmit', { prompt: 'Rename the variable usr to user in this function.' });

    expect(result).toEqual({ context: null, stopAsk: null });
  });

  /**
   * The nudge states a fact about the message and gives no order.
   * Simulates: flow 6, step 2 (the nudge is read as information).
   * @see build/test/TESTING.md#flow-6-prompt-nudge
   * @see https://code.claude.com/docs/en/hooks
   */
  it.fails('states a fact and gives no order', async () => {
    const { context } = await hookRun('UserPromptSubmit', { prompt: 'Remember that we deploy on Tuesdays.' });

    expect(ordersFind(context ?? 'Always fail while there is no nudge.')).toEqual([]);
  });
});
