import { spawn } from 'node:child_process';
import { join } from 'node:path';

import { buildRoot } from './constants.ts';

/** How long one Codex command may take on the slowest runner: a whole `codex exec` turn with its hooks. */
const commandTimeoutMs = 120_000;

/** How long the processes Codex leaves behind may take to end once stopped. */
const groupEndTimeoutMs = 10_000;

/**
 * Runs one `codex` command of the pinned CLI in the given folder and returns its standard output; fails with its
 * output when it fails. Standard input is closed at once: `codex exec` otherwise waits for more of the prompt there.
 * Codex runs in a process group of its own, and the group is ended before this returns: every Codex start begins a
 * sync of OpenAI's curated plugins with `git`, and Codex exits without waiting for it, so that `git` would go on
 * writing into the throwaway home while the test removes it.
 * Used by: codexSessionPlay and codexInstallPlay.
 * @see build/test/TESTING.md#flow-10-codex
 */
export async function codexCliRun(args: string[], env: NodeJS.ProcessEnv, cwd?: string): Promise<string> {
  const codex = join(buildRoot, 'node_modules', '.bin', 'codex');
  const child = spawn(codex, args, { env, cwd, detached: true, stdio: ['pipe', 'pipe', 'pipe'] });
  child.stdin.on('error', () => {});
  child.stdin.end();
  const stdout: Buffer[] = [];
  const stderr: Buffer[] = [];
  child.stdout.on('data', (chunk: Buffer) => stdout.push(chunk));
  child.stderr.on('data', (chunk: Buffer) => stderr.push(chunk));
  const timer = setTimeout(() => groupSignal(child.pid, 'SIGKILL'), commandTimeoutMs);
  const exitCode = await new Promise<number | null>((resolve, reject) => {
    child.on('error', reject);
    child.on('close', (code) => resolve(code));
  }).finally(() => clearTimeout(timer));
  await groupEnd(child.pid);
  if (exitCode !== 0) throw new Error(`codex ${args[0]} exited with ${exitCode}\n${Buffer.concat(stderr).toString('utf8')}`);
  return Buffer.concat(stdout).toString('utf8');
}

/**
 * Stops whatever is left of the Codex process group and waits until it is gone.
 * Used by: codexCliRun.
 */
async function groupEnd(pid: number | undefined): Promise<void> {
  groupSignal(pid, 'SIGKILL');
  const deadline = Date.now() + groupEndTimeoutMs;
  while (groupSignal(pid, 0)) {
    if (Date.now() > deadline) throw new Error(`codex process group ${pid} did not end`);
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

/**
 * Sends a signal to the process group led by `pid`; false when the group no longer exists.
 * Used by: codexCliRun and groupEnd.
 */
function groupSignal(pid: number | undefined, signal: NodeJS.Signals | 0): boolean {
  if (pid === undefined) return false;
  try {
    process.kill(-pid, signal);
    return true;
  } catch {
    return false;
  }
}
