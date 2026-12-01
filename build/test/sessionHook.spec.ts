import { describe, expect, it } from 'vitest';

import { claudeToolPrefix, hookContextLimit, librarianSkillName, liveToolNames } from './constants.ts';
import { hookRun } from './hookRun.ts';
import { ordersFind } from './ordersFind.ts';

// Flow 5 (session context): TESTING.md#flow-5-session-context. Every session start, resume, clear, compaction and
// subagent gets a few factual sentences: Teamlib is connected, the agent is the team's librarian, the tools' names,
// and where the rules are. `it.fails` until the session hook is built.

describe('session hook', () => {
  /**
   * A new session learns that Teamlib is there and that the librarian skill holds the rules.
   * Simulates: flow 5, step 1 (SessionStart with source "startup").
   * @see build/test/TESTING.md#flow-5-session-context
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#61-what-the-claude-plugin-ships
   */
  it.fails('points a new session at the librarian skill', async () => {
    const { context } = await hookRun('SessionStart', { source: 'startup' });

    expect(context).toContain(librarianSkillName);
  });

  /**
   * Compaction drops the start of the conversation, so the hook gives the context again afterwards.
   * Simulates: flow 5, step 2 (SessionStart with source "compact").
   * @see build/test/TESTING.md#flow-5-session-context
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#3-what-we-take-from-mempalace
   */
  it.fails('gives the context again after compaction', async () => {
    const { context } = await hookRun('SessionStart', { source: 'compact' });

    expect(context).toContain(librarianSkillName);
  });

  /**
   * A subagent starts with its own context, so it gets the same sentences and can file entries too.
   * Simulates: flow 5, step 3 (SubagentStart for a general-purpose subagent).
   * @see build/test/TESTING.md#flow-5-session-context
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#61-what-the-claude-plugin-ships
   */
  it.fails('gives a subagent the same context', async () => {
    const { context } = await hookRun('SubagentStart', { agent_id: 'agent-1', agent_type: 'general-purpose' });

    expect(context).toContain(librarianSkillName);
  });

  /**
   * The context names each live tool by its full Claude name, so deferred tools can be found and loaded by name.
   * Simulates: flow 5, step 4 (the agent looks for Teamlib's tools).
   * @see build/test/TESTING.md#flow-5-session-context
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#61-what-the-claude-plugin-ships
   */
  it.fails('names every live tool by its full Claude name', async () => {
    const { context } = await hookRun('SessionStart', { source: 'startup' });
    const missing = liveToolNames.filter((tool) => !(context ?? '').includes(`${claudeToolPrefix}${tool}`));

    expect(missing).toEqual([]);
  });

  /**
   * The context stays under Claude Code's 10,000-character cap, above which only a preview reaches Claude.
   * Simulates: flow 5, step 4 (the context arrives whole).
   * @see build/test/TESTING.md#flow-5-session-context
   * @see https://code.claude.com/docs/en/hooks
   */
  it.fails('stays under the 10,000-character context cap', async () => {
    const { context } = await hookRun('SessionStart', { source: 'startup' });

    expect(context?.length ?? Infinity).toBeLessThan(hookContextLimit);
  });

  /**
   * The context states facts and gives no orders, since commands in injected text can trip injection defences.
   * Simulates: flow 5, variation A (the context is read as information, not as an instruction to obey).
   * @see build/test/TESTING.md#flow-5-session-context
   * @see https://code.claude.com/docs/en/hooks
   */
  it.fails('states facts and gives no orders', async () => {
    const { context } = await hookRun('SessionStart', { source: 'startup' });

    expect(ordersFind(context ?? 'Always fail while there is no context.')).toEqual([]);
  });
});
