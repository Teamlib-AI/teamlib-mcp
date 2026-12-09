import { describe, expect, it } from 'vitest';

import { codexSessionPlay } from './codexSessionPlay.ts';
import { captureContractPath, librarianSkillName } from './constants.ts';
import { jsonRead } from './jsonRead.ts';
import type { CaptureContract } from './types.ts';

// Flow 10 (Codex), session-start note and checkpoint: TESTING.md#flow-10-codex. The same shared hook scripts as in
// Claude Code, run by Codex. `it.fails` until the Codex packages are built.

/** A Codex session, an install and a continued turn on the slowest runner. */
const sessionTimeoutMs = 300_000;

describe('Codex session hooks', () => {
  /**
   * The agent starts each session knowing where Teamlib's rules are and the session's id, which it needs to link
   * entries to turns: the same id the capture hooks send.
   * Simulates: flow 10, step 4 (session start).
   * @see build/test/TESTING.md#flow-10-codex
   */
  it.fails(
    'gives the agent the librarian context and the session id',
    async () => {
      const contract = await jsonRead<CaptureContract>(captureContractPath);
      const { calls, modelRequests } = await codexSessionPlay([{ message: 'Hello.' }]);
      const session = String(calls.find((call) => call.tool === contract.tool)?.arguments.session_id);
      const [first] = modelRequests;

      expect([first?.includes(librarianSkillName), first?.includes(session)]).toEqual([true, true]);
    },
    sessionTimeoutMs,
  );

  /**
   * At the interval the checkpoint asks once for the session note and decisions, and the continued turn then ends:
   * two model requests, the second carrying the ask. The interval comes from the environment here; members keep 15.
   * Simulates: flow 10, step 7 (a checkpoint with an interval of 1).
   * @see build/test/TESTING.md#flow-10-codex
   */
  it.fails(
    'asks for the checkpoint once, then lets the turn end',
    async () => {
      const { modelRequests } = await codexSessionPlay([{ message: 'Hello.' }], { CLAUDE_PLUGIN_OPTION_CHECKPOINT_INTERVAL: '1' });

      expect([modelRequests.length, modelRequests[1]?.includes('Teamlib checkpoint')]).toEqual([2, true]);
    },
    sessionTimeoutMs,
  );
});
