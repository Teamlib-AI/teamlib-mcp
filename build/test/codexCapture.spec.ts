import { describe, expect, it } from 'vitest';

import { codexSessionPlay } from './codexSessionPlay.ts';
import { captureContractPath } from './constants.ts';
import { jsonRead } from './jsonRead.ts';
import { fakeAnswer } from './sessionPlay.ts';
import type { CaptureContract } from './types.ts';

// Flow 10 (Codex), capture: TESTING.md#flow-10-codex. Each test plays real `codex exec` sessions with both plugins
// installed, a fake model (no cost) and the Teamlib stand-in. `it.fails` until the Codex packages are built.

/** Codex sessions, an install and up to two turns on the slowest runner. */
const sessionTimeoutMs = 300_000;

/** The member's message in every test. */
const memberMessage = 'We decided: the deploy script runs on Tuesdays at 09:00. Can you note that?';

describe('Codex capture', () => {
  /**
   * One exchange reaches Teamlib as one turn, word for word, with Codex's own turn id on both parts.
   * Simulates: flow 10, steps 5 and 6 (a message and its answer).
   * @see build/test/TESTING.md#flow-10-codex
   * @see https://developers.openai.com/codex/hooks
   */
  it(
    "sends the member's message and the final answer word for word, as one turn",
    async () => {
      const contract = await jsonRead<CaptureContract>(captureContractPath);
      const { calls } = await codexSessionPlay([{ message: memberMessage }]);
      const sent = calls
        .filter((call) => call.tool === contract.tool)
        .map(({ arguments: { part, text, toolSessionId: session, toolTurnId: turn } }) => ({ part, text, session, turn }));
      const [first] = sent;

      expect(sent).toEqual([
        { part: 'prompt', text: memberMessage, session: first?.session, turn: first?.turn },
        { part: 'answer', text: fakeAnswer, session: first?.session, turn: first?.turn },
      ]);
    },
    sessionTimeoutMs,
  );

  /**
   * A captured turn carries only the turn: no working folder or other path.
   * Simulates: flow 10, step 6 (what one hook call sends).
   * @see build/test/TESTING.md#flow-10-codex
   */
  it(
    'sends only the turn, never the working folder',
    async () => {
      const contract = await jsonRead<CaptureContract>(captureContractPath);
      const { calls } = await codexSessionPlay([{ message: memberMessage }]);
      const fields = calls.filter((call) => call.tool === contract.tool).map((call) => Object.keys(call.arguments).toSorted());

      expect(fields).toEqual([
        ['agentTool', 'part', 'text', 'toolSessionId', 'toolTurnId'],
        ['agentTool', 'part', 'text', 'toolSessionId', 'toolTurnId'],
      ]);
    },
    sessionTimeoutMs,
  );

  /**
   * Once the member pauses capture, the next session sends nothing: teamlib-capture is disabled in the Codex config.
   * Simulates: flow 10, step 8 (a message, the pause, a message in a new session).
   * @see build/test/TESTING.md#flow-10-codex
   */
  it(
    'sends nothing more once the member pauses capture',
    async () => {
      const contract = await jsonRead<CaptureContract>(captureContractPath);
      const { calls } = await codexSessionPlay([{ message: memberMessage }, { pause: true }, { message: 'A private aside.' }]);
      const texts = calls.filter((call) => call.tool === contract.tool).map((call) => call.arguments.text);

      expect(texts).toEqual([memberMessage, fakeAnswer]);
    },
    sessionTimeoutMs,
  );
});
