import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { claudeCliRun } from './claudeCliRun.ts';
import { claudeEnv } from './claudeEnv.ts';
import { claudeInstallLine } from './constants.ts';
import { repoCopy } from './repoCopy.ts';

/** One installed plugin as `claude plugin list --json` reports it. */
export interface InstalledPlugin {
  id: string;
  enabled: boolean;
}

/**
 * Runs the member's one install line from INSTALL.md against a copy of this repo, in a throwaway config folder, and
 * returns the Teamlib plugins installed afterwards. Makes no model call.
 * Used by: the marketplace spec (flow 1).
 * @see build/test/TESTING.md#flow-1-install-claude
 */
export async function claudeInstallPlay(): Promise<InstalledPlugin[]> {
  const copyRoot = await repoCopy();
  const configDir = await mkdtemp(join(tmpdir(), 'teamlib-mcp-install-'));
  const env = claudeEnv(configDir);
  try {
    await claudeCliRun([...claudeInstallLine.split(' ').slice(1, -1), copyRoot], env);
    const listed = JSON.parse(await claudeCliRun(['plugin', 'list', '--json'], env)) as InstalledPlugin[];
    return listed.filter((plugin) => plugin.id.endsWith('@teamlib')).map(({ id, enabled }) => ({ id, enabled }));
  } finally {
    await rm(copyRoot, { recursive: true, force: true });
    await rm(configDir, { recursive: true, force: true });
  }
}
