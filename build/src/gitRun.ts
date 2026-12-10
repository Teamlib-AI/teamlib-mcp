import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

/**
 * Runs git in the repo and returns its output, or null when git fails, such as `git show` of a file that does not
 * exist at the given commit yet.
 * Used by: versionBumpCli (flow 4, step 2).
 * @see build/test/TESTING.md#flow-4-version-and-release
 */
export async function gitRun(repoRoot: string, args: string[]): Promise<string | null> {
  try {
    return (await promisify(execFile)('git', args, { cwd: repoRoot })).stdout;
  } catch {
    return null;
  }
}
