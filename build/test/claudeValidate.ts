import { execFile } from 'node:child_process';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

import { buildRoot, repoRoot } from './constants.ts';
import type { ClaudeValidateResult } from './types.ts';

/**
 * Runs `claude plugin validate --strict` from the pinned Claude Code CLI on a repo-relative path: a plugin folder,
 * or the repo root for the marketplace. Free: it reads files and makes no model calls. A throwaway config folder
 * keeps it away from the machine's own Claude settings.
 * Used by: the marketplace and Claude plugin specs.
 * @see build/test/TESTING.md#flow-1-install-claude
 */
export async function claudeValidate(path: string): Promise<ClaudeValidateResult> {
  const claude = join(buildRoot, 'node_modules', '.bin', 'claude');
  const configDir = await mkdtemp(join(tmpdir(), 'teamlib-mcp-claude-'));

  try {
    const { stdout, stderr } = await promisify(execFile)(claude, ['plugin', 'validate', '--strict', join(repoRoot, path)], {
      env: { ...process.env, CLAUDE_CONFIG_DIR: configDir },
    });
    return { exitCode: 0, output: stdout + stderr };
  } catch (error) {
    // A missing CLI comes back as code "ENOENT", not as an exit code.
    const failed = error as { code?: number | string; stdout?: string; stderr?: string };
    const exitCode = typeof failed.code === 'number' ? failed.code : 127;
    return { exitCode, output: `${failed.stdout ?? ''}${failed.stderr ?? ''}${String(error)}` };
  }
}
