import { describe, expect, it } from 'vitest';

import { captureContractPath } from './constants.ts';
import { jsonRead } from './jsonRead.ts';
import { fakeAnswer, sessionPlay } from './sessionPlay.ts';
import type { CaptureContract } from './types.ts';

// Flow 5 (capture): TESTING.md#flow-5-capture. Each test plays a real headless Claude Code session with both plugins
// installed, a fake model (no cost) and a local stand-in for the Teamlib server, then reads what the stand-in got.
// The capture plugin is built (platforms/claude-capture).

/** A session start, two plugin installs and up to three turns on the slowest runner. */
const sessionTimeoutMs = 240_000;

/** The member's message in every test: a decision, as a member would type it. */
const memberMessage = 'We decided: the deploy script runs on Tuesdays at 09:00. Can you note that?';

describe('capture', () => {
  /**
   * One exchange reaches Teamlib as one turn: the member's message and the final answer, each word for word, sent
   * to the capture tool with the same session and turn id. Member and organization are not sent: the server takes
   * them from the sign-in.
   * Simulates: flow 5, steps 1 and 2 (a member sends a message and gets an answer).
   * @see build/test/TESTING.md#flow-5-capture
   * @see https://github.com/Teamlib-AI/teamlib/pull/250
   */
  it(
    "sends the member's message and the final answer word for word, as one turn",
    async () => {
      const contract = await jsonRead<CaptureContract>(captureContractPath);
      const { calls } = await sessionPlay([{ message: memberMessage }]);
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
   * A captured turn carries only the turn: the agent tool, its session and turn ids, part and text. No working folder or other path
   * from the member's machine is sent; a hook can pass a value only as it is, so the path is left out entirely.
   * Simulates: flow 5, step 2 (what one hook call sends).
   * @see build/test/TESTING.md#flow-5-capture
   */
  it(
    'sends only the turn, never the working folder',
    async () => {
      const contract = await jsonRead<CaptureContract>(captureContractPath);
      const { calls } = await sessionPlay([{ message: memberMessage }]);
      const fields = calls.filter((call) => call.tool === contract.tool).map((call) => Object.keys(call.arguments).toSorted());

      expect(fields).toEqual([
        ['agentTool', 'part', 'text', 'toolSessionId', 'toolTurnId'],
        ['agentTool', 'part', 'text', 'toolSessionId', 'toolTurnId'],
      ]);
    },
    sessionTimeoutMs,
  );

  /**
   * Once the member pauses capture, the next message and its answer never leave the machine: the capture plugin is
   * disabled and its hooks no longer run. Only the turn before the pause reaches Teamlib.
   * Simulates: flow 5, step 4 (a message, /teamlib:pause with /reload-plugins, another message).
   * @see build/test/TESTING.md#flow-5-capture
   */
  it(
    'sends nothing more once the member pauses capture',
    async () => {
      const contract = await jsonRead<CaptureContract>(captureContractPath);
      const { calls } = await sessionPlay([{ message: memberMessage }, { pause: true }, { message: 'A private aside.' }]);
      const texts = calls.filter((call) => call.tool === contract.tool).map((call) => call.arguments.text);

      expect(texts).toEqual([memberMessage, fakeAnswer]);
    },
    sessionTimeoutMs,
  );

  /**
   * With Teamlib unreachable the capture hooks give up quietly: the member still gets the answer and no prompt is
   * blocked. Capture fails open.
   * Simulates: flow 5, variation A (the server is down while the member works).
   * @see build/test/TESTING.md#flow-5-capture
   */
  it(
    'answers the member while Teamlib is unreachable',
    async () => {
      const { answers } = await sessionPlay([{ message: memberMessage }], false);

      expect(answers).toEqual([fakeAnswer]);
    },
    sessionTimeoutMs,
  );
});
