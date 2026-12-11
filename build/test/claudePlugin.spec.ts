import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { claudeValidate } from './claudeValidate.ts';
import { claudeMcpConfigPath, claudePluginPath, mcpUrl, repoRoot } from './constants.ts';
import { jsonRead } from './jsonRead.ts';

// Flow 1 (install, Claude), steps 3 to 5: TESTING.md#flow-1-install-claude. Claude loads the plugin, connects to
// Teamlib and offers the setup skill.

describe('Claude plugin', () => {
  /**
   * The plugin passes Claude's own strict validation, as CI runs it on every PR.
   * Simulates: flow 1, step 3 (Claude loads platforms/claude without warnings).
   * @see build/test/TESTING.md#flow-1-install-claude
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#5-versioning-and-release-per-platform
   */
  it('passes claude plugin validate --strict', async () => {
    const result = await claudeValidate(claudePluginPath);

    expect(result.exitCode, result.output).toBe(0);
  });

  /**
   * The plugin declares one remote MCP server, `teamlib`, of type http at the fixed public URL, with one plain
   * header that names the plugin as the client, so the server offers it the capture tools. No Authorization header:
   * one would switch OAuth off, and the plugin holds no secrets.
   * Simulates: flow 1, step 4 (the first tool call goes to api.teamlib.ai and starts the OAuth sign-in).
   * @see build/test/TESTING.md#flow-1-install-claude
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#4-install-and-update-flow-claude
   */
  it('connects to https://api.teamlib.ai/mcp over http, as the plugin client', async () => {
    const mcpConfig = await jsonRead<Record<string, unknown>>(claudeMcpConfigPath);

    expect(mcpConfig).toEqual({ teamlib: { type: 'http', url: mcpUrl, headers: { 'X-Teamlib-Client': 'plugin' } } });
  });

  /**
   * The plugin ships the `setup` skill (shown as teamlib:setup): connect, sign in, check, fix common failures.
   * Simulates: flow 1, step 5 (the member asks how to connect Teamlib).
   * @see build/test/TESTING.md#flow-1-install-claude
   * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#1-names
   */
  it('ships the setup skill', async () => {
    const skills = await readdir(join(repoRoot, claudePluginPath, 'skills'));

    expect(skills).toContain('setup');
  });
});
