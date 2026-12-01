import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

import { toolListSource } from './constants.ts';
import type { TeamlibCheckout } from './types.ts';

const run = promisify(execFile);

/**
 * Clones Teamlib-AI/teamlib at `toolListSource.ref` (main) into a temporary folder, with `gh` and the member's own
 * sign-in (the repo is private), and installs only the MCP server's dependencies, from its lockfile and without
 * install scripts. `remove` deletes the folder.
 * Used by: the sync step when no local checkout is given (flow 3, the arrow into step 1).
 * @see build/README.md#tool-names
 */
export async function teamlibCheckout(): Promise<TeamlibCheckout> {
  const root = await mkdtemp(join(tmpdir(), 'teamlib-tools-sync-'));
  const remove = (): Promise<void> => rm(root, { recursive: true, force: true });
  try {
    const { repo, ref, mcpPackage } = toolListSource;
    await run('gh', ['repo', 'clone', repo, root, '--', '--depth', '1', '--branch', ref]);
    await run('pnpm', ['install', '--frozen-lockfile', '--ignore-scripts', '--filter', `${mcpPackage}...`], { cwd: root });
    return { root, remove };
  } catch (error) {
    await remove();
    throw error;
  }
}
