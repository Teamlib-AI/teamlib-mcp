import { describe, expect, it } from 'vitest';

import { capturePluginPath, claudeSignInSteps, librarianSkillName } from './constants.ts';
import { hookRun } from './hookRun.ts';
import { ordersFind } from './ordersFind.ts';

// Flow 6 (session-start note): TESTING.md#flow-6-session-start-note. At the start of a session and after compaction
// the agent gets a few factual lines (the librarian, this session's id) and the member sees one line per plugin:
// checkpoints and how to change them, capture and how to pause it. The session hooks are built.

/** The session id Claude Code gives the hooks of the session the tests play. */
const sessionId = 'test-session';

describe('session-start note', () => {
  /**
   * A new session learns that Teamlib is there, where the librarian's rules are, and how Teamlib knows this
   * session: the agent tool and its session id, the pair the agent reads the session's turns by when it links
   * entries to the turns they came from.
   * Simulates: flow 6, step 1 (SessionStart with source "startup").
   * @see build/test/TESTING.md#flow-6-session-start-note
   * @see https://github.com/Teamlib-AI/teamlib/pull/250
   */
  it('gives the agent the librarian context, the agent tool and the session id', async () => {
    const { context } = await hookRun('SessionStart', { source: 'startup' });
    const named = [librarianSkillName, 'agentTool claude-code', `toolSessionId ${sessionId}`].map((part) => context?.includes(part));

    expect(named).toEqual([true, true, true]);
  });

  /**
   * Teamlib lists only its everyday tools; the agent learns at the start that it finds the others with `find_tools`
   * and runs them with `run_tool` (server PR 273).
   * Simulates: flow 6, step 1 (SessionStart with source "startup").
   * @see build/test/TESTING.md#flow-6-session-start-note
   */
  it('tells the agent how to reach the tools Teamlib does not list', async () => {
    const { context } = await hookRun('SessionStart', { source: 'startup' });

    expect([context?.includes('find_tools'), context?.includes('run_tool')]).toEqual([true, true]);
  });

  /**
   * Compaction drops the start of the conversation, so the context comes again after it.
   * Simulates: flow 6, step 1 (SessionStart with source "compact").
   * @see build/test/TESTING.md#flow-6-session-start-note
   */
  it('gives the context again after compaction', async () => {
    const { context } = await hookRun('SessionStart', { source: 'compact' });

    expect(context).toContain(librarianSkillName);
  });

  /**
   * The member sees one line saying checkpoints are on, how often, and where to change that (`/config`).
   * Simulates: flow 6, step 1 (a member who changed nothing starts a session).
   * @see build/test/TESTING.md#flow-6-session-start-note
   */
  it('tells the member whether checkpoints are on and how to change them', async () => {
    const { notice } = await hookRun('SessionStart', { source: 'startup' }, { checkpoint: 'true', checkpoint_interval: '15' });

    expect(notice).toMatch(/checkpoint[^\n]*15[^\n]*\/config/i);
  });

  /**
   * While the capture plugin is enabled, the member sees one line saying that this session's messages and final
   * answers go to Teamlib, who can read them, and how to pause or remove capture.
   * Simulates: flow 6, step 1 (the capture plugin's own session-start hook).
   * @see build/test/TESTING.md#flow-6-session-start-note
   */
  it('tells the member that capture is on, who can read it, and how to pause or remove it', async () => {
    const { notice } = await hookRun('SessionStart', { source: 'startup' }, {}, undefined, capturePluginPath);
    const said = [/every member/i.test(notice ?? ''), notice?.includes('/teamlib:pause'), notice?.includes('claude plugin uninstall teamlib-capture@teamlib')];

    expect(said).toEqual([true, true, true]);
  });

  /**
   * The context states facts and gives no orders, since commands in injected text can trip injection defences.
   * Simulates: flow 6, step 1 (the context is read as information, not as an instruction to obey).
   * @see build/test/TESTING.md#flow-6-session-start-note
   * @see https://code.claude.com/docs/en/hooks
   */
  it('states facts and gives no orders', async () => {
    const { context } = await hookRun('SessionStart', { source: 'startup' });

    expect(ordersFind(context ?? 'Always fail while there is no context.')).toEqual([]);
  });

  /**
   * Without the plugin's sign-in its tools do nothing, yet the member may have Teamlib another way, such as a
   * claude.ai Teamlib connector: the context says those serve under their own names, and that with no Teamlib tools
   * at all the one step is a line to the member about the plugin's one-time sign-in (dogfood, 2026-12-10).
   * Simulates: flow 6, variation A (the plugin's server is not signed in, a claude.ai connector is).
   * @see build/test/TESTING.md#flow-6-session-start-note
   */
  it('names other Teamlib tools and the one-time sign-in for when the plugin is not signed in', async () => {
    const { context } = await hookRun('SessionStart', { source: 'startup' });
    const said = [/claude\.ai/i.test(context ?? ''), /no Teamlib tools/i.test(context ?? ''), ...claudeSignInSteps.map((step) => context?.includes(step))];

    expect(said).toEqual([true, true, ...claudeSignInSteps.map(() => true)]);
  });
});
