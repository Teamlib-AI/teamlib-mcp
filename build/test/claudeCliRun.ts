import { execFile } from 'node:child_process';
import { join } from 'node:path';
import { promisify } from 'node:util';

import { buildRoot } from './constants.ts';

/** How long one CLI command may take on the slowest runner, including a marketplace clone of a local copy. */
const commandTimeoutMs = 90_000;

/**
 * Runs one `claude` command of the pinned CLI and returns its standard output; fails with its output when it fails.
 * Used by: sessionPlay and claudeInstallPlay.
 */
export async function claudeCliRun(args: string[], env: NodeJS.ProcessEnv): Promise<string> {
  const claude = join(buildRoot, 'node_modules', '.bin', 'claude');
  const { stdout } = await promisify(execFile)(claude, args, { env, timeout: commandTimeoutMs });
  return stdout;
}
