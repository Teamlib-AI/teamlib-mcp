import { execFile } from 'node:child_process';
import { join } from 'node:path';
import { promisify } from 'node:util';

import { buildRoot } from './constants.ts';

/** How long one Codex command may take on the slowest runner: a whole `codex exec` turn with its hooks. */
const commandTimeoutMs = 120_000;

/**
 * Runs one `codex` command of the pinned CLI in the given folder and returns its standard output; fails with its
 * output when it fails.
 * Used by: codexSessionPlay and codexInstallPlay.
 */
export async function codexCliRun(args: string[], env: NodeJS.ProcessEnv, cwd?: string): Promise<string> {
  const codex = join(buildRoot, 'node_modules', '.bin', 'codex');
  const { stdout } = await promisify(execFile)(codex, args, { env, cwd, timeout: commandTimeoutMs, maxBuffer: 64 * 1024 * 1024 });
  return stdout;
}
