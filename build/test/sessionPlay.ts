import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

import { claudeCliRun } from './claudeCliRun.ts';
import { claudeEnv } from './claudeEnv.ts';
import { buildRoot, captureContractPath, claudeInstallLine } from './constants.ts';
import { fakeModelStart } from './fakeModelStart.ts';
import { jsonRead } from './jsonRead.ts';
import { repoCopy } from './repoCopy.ts';
import { teamlibStandInStart } from './teamlibStandInStart.ts';
import type { CaptureContract, StandInCall } from './types.ts';

/** One step of a played session: the member sends a message. */
export interface SessionStep {
  message: string;
}

/** What a played session left: the calls the Teamlib stand-in got and the answers the member saw. */
export interface SessionPlayed {
  calls: StandInCall[];
  answers: string[];
}

/** The fixed answer of the fake model; the capture spec expects it word for word. */
export const fakeAnswer = 'The deploy script runs on Tuesdays at 09:00.';

/** How long one turn may take: the slowest CI runner starts Claude Code, its plugins and both hooks. */
const turnTimeoutMs = 90_000;

/** After the last turn, time for a Stop hook still in flight to reach the stand-in. */
const settleMs = 3_000;

/**
 * Plays a headless Claude Code session with this repo's plugins installed, the way a member would, at no cost: the
 * pinned CLI, a throwaway config folder, a local fake model (fakeModelStart), and a local Teamlib stand-in
 * (teamlibStandInStart) in place of the `teamlib` server of a copy of this repo. It installs the plugin with the
 * member's one install line from the copy's marketplace, and nothing else, then sends each message and waits for its
 * answer. With `teamlibUp` false the stand-in is stopped before the session, so Teamlib is unreachable.
 * Used by: the capture spec.
 * @see build/test/TESTING.md#flow-5-capture
 */
export async function sessionPlay(steps: SessionStep[], teamlibUp = true): Promise<SessionPlayed> {
  const contract = await jsonRead<CaptureContract>(captureContractPath);
  const model = await fakeModelStart(fakeAnswer);
  const standIn = await teamlibStandInStart([contract.tool]);
  if (!teamlibUp) await standIn.stop();
  const copyRoot = await repoCopy();
  const configDir = await mkdtemp(join(tmpdir(), 'teamlib-mcp-session-'));
  const env = claudeEnv(configDir, model.baseUrl);

  try {
    // Only the URL changes: the built headers stay, so the stand-in sees what the server would.
    const mcpConfigPath = join(copyRoot, 'platforms/claude/.mcp.json');
    const mcpConfig = JSON.parse(await readFile(mcpConfigPath, 'utf8')) as { teamlib: { url: string } };
    mcpConfig.teamlib.url = standIn.url;
    await writeFile(mcpConfigPath, JSON.stringify(mcpConfig));
    // The member's one install line, from the copy, and nothing else: capture runs from the install.
    await claudeCliRun([...claudeInstallLine.split(' ').slice(1, -1), copyRoot], env);
    const answers = await stepsPlay(steps, env, configDir);
    await new Promise((resolve) => setTimeout(resolve, settleMs));
    return { calls: standIn.calls, answers };
  } finally {
    if (teamlibUp) await standIn.stop();
    await model.stop();
    await rm(copyRoot, { recursive: true, force: true });
    await rm(configDir, { recursive: true, force: true });
  }
}

/**
 * Runs one headless session that reads its messages as stream-json, plays the steps in order and returns the
 * answers. Each message waits for its `result` line.
 * Used by: sessionPlay.
 */
async function stepsPlay(steps: SessionStep[], env: NodeJS.ProcessEnv, workDir: string): Promise<string[]> {
  const claude = join(buildRoot, 'node_modules', '.bin', 'claude');
  const args = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--model', 'claude-haiku-4-5', '--no-session-persistence'];
  const child = spawn(claude, args, { env, cwd: workDir, stdio: ['pipe', 'pipe', 'pipe'] });
  const answers: string[] = [];
  const waiters: (() => void)[] = [];
  createInterface({ input: child.stdout }).on('line', (line) => {
    const event = JSON.parse(line) as { type?: string; result?: string };
    if (event.type !== 'result') return;
    answers.push(event.result ?? '');
    waiters.shift()?.();
  });
  const send = (text: string): Promise<void> =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`No answer within ${turnTimeoutMs} ms to: ${text}`)), turnTimeoutMs);
      waiters.push(() => {
        clearTimeout(timer);
        resolve();
      });
      child.stdin.write(`${JSON.stringify({ type: 'user', message: { role: 'user', content: text } })}\n`);
    });

  try {
    for (const step of steps) await send(step.message);
  } finally {
    child.stdin.end();
    child.kill();
  }
  return answers;
}
