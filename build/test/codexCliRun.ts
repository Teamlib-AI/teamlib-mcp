import { execFile } from 'node:child_process';
import { join } from 'node:path';

import { buildRoot } from './constants.ts';

/** How long one Codex command may take on the slowest runner: a whole `codex exec` turn with its hooks. */
const commandTimeoutMs = 120_000;

/**
 * Runs one `codex` command of the pinned CLI in the given folder and returns its standard output; fails with its
 * output when it fails. Standard input is closed at once: `codex exec` otherwise waits for more of the prompt there.
 * Used by: codexSessionPlay and codexInstallPlay.
 */
export function codexCliRun(args: string[], env: NodeJS.ProcessEnv, cwd?: string): Promise<string> {
  const codex = join(buildRoot, 'node_modules', '.bin', 'codex');
  return new Promise((resolve, reject) => {
    const child = execFile(codex, args, { env, cwd, timeout: commandTimeoutMs, maxBuffer: 64 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error) reject(new Error(`${error.message}\n${stderr}`));
      else resolve(stdout);
    });
    child.stdin?.on('error', () => {});
    child.stdin?.end();
  });
}
