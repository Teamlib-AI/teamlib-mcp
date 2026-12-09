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
   * A captured turn carries the turn and the working folder's path as the project, nothing else. The hook passes
   * the path as it is (a hook cannot shorten it) and Teamlib keeps only its last folder name (Vitali via the
   * coordinator, 2026-12-09; server PR 268 trims it).
   * Simulates: flow 10, what one hook call sends.
   * @see build/test/TESTING.md#flow-10-codex
   */
  it(
    'sends the turn and the working folder as the project, nothing else',
    async () => {
      const contract = await jsonRead<CaptureContract>(captureContractPath);
      const { calls } = await codexSessionPlay([{ message: memberMessage }]);
      const sends = calls.filter((call) => call.tool === contract.tool);
      const fields = sends.map((call) => Object.keys(call.arguments).toSorted());
      const projects = new Set(sends.map((call) => String(call.arguments.project)));

      expect(fields).toEqual([
        ['agentTool', 'part', 'project', 'text', 'toolSessionId', 'toolTurnId'],
        ['agentTool', 'part', 'project', 'text', 'toolSessionId', 'toolTurnId'],
      ]);
      expect([projects.size, [...projects].every((project) => project.startsWith('/'))]).toEqual([1, true]);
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
