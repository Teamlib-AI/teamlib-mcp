import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { codexCliRun } from './codexCliRun.ts';
import { codexEnv } from './codexEnv.ts';
import { codexInstallLine } from './constants.ts';
import { repoCopy } from './repoCopy.ts';

/**
 * Runs the member's Codex install line from INSTALL.md, without its sign-in, against a copy of this repo in a
 * throwaway home, and returns the Codex config it left. Makes no model call.
 * Used by: the Codex marketplace spec (flow 10).
 * @see build/test/TESTING.md#flow-10-codex
 */
export async function codexInstallPlay(): Promise<string> {
  const copyRoot = await repoCopy();
  const homeDir = await mkdtemp(join(tmpdir(), 'teamlib-mcp-codex-install-'));
  const env = codexEnv(homeDir);
  try {
    for (const command of codexInstallLine.split(' && ').filter((line) => !line.includes(' mcp login '))) {
      const args = command.split(' ').slice(1);
      await codexCliRun(args.map((arg) => (arg === 'Teamlib-AI/teamlib-mcp' ? copyRoot : arg)), env);
    }
    return await readFile(join(homeDir, '.codex', 'config.toml'), 'utf8');
  } finally {
    await rm(copyRoot, { recursive: true, force: true });
    await rm(homeDir, { recursive: true, force: true });
  }
}
