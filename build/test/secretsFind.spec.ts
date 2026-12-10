import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { claudeMcpConfigPath, mcpUrl, repoRoot } from './constants.ts';
import { repoCopy } from './repoCopy.ts';
import { stepLoad } from './stepLoad.ts';
import type { SecretsFindModule } from './types.ts';

// Flow 1 (install, Claude), variation A: TESTING.md#flow-1-install-claude. Nothing a member installs may carry a
// secret. `it.fails` until `secretsFind` exists.

describe('secrets check', () => {
  /**
   * The files members install (marketplace, shared sources, platform packages) hold no token, key or header.
   * Simulates: flow 1, variation A, on the committed repo.
   * @see build/test/TESTING.md#flow-1-install-claude
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#fixed-decisions
   */
  it.fails('finds no secret in the repo', async () => {
    const { secretsFind } = await stepLoad<SecretsFindModule>('secretsFind');

    expect(await secretsFind(repoRoot)).toEqual([]);
  });

  /**
   * An Authorization header pasted into the Claude MCP config is found, so the PR fails before it ships.
   * Simulates: flow 1, variation A (a careless edit adds a bearer token).
   * @see build/test/TESTING.md#flow-1-install-claude
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#fixed-decisions
   */
  it.fails('finds an Authorization header in the MCP config', async () => {
    const { secretsFind } = await stepLoad<SecretsFindModule>('secretsFind');
    const copyRoot = await repoCopy();
    const leaked = { teamlib: { type: 'http', url: mcpUrl, headers: { Authorization: 'Bearer example-not-a-token' } } };
    await mkdir(dirname(join(copyRoot, claudeMcpConfigPath)), { recursive: true });
    await writeFile(join(copyRoot, claudeMcpConfigPath), JSON.stringify(leaked));

    expect(await secretsFind(copyRoot)).toEqual([claudeMcpConfigPath]);
  });
});
