import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { codexMcpConfigPath, codexPluginPath, codexSkillPath, commandNames, mcpUrl, repoRoot } from './constants.ts';
import { jsonRead } from './jsonRead.ts';
import { skillRead } from './skillRead.ts';

// Flow 10 (Codex), the teamlib plugin: TESTING.md#flow-10-codex. The shared skill text, built for Codex, with the
// steps Codex needs: sign in right after install, trust the hooks once, update by hand. `it.fails` until built.

describe('Codex plugin', () => {
  /**
   * The plugin's server is Teamlib's remote endpoint, so Codex signs the member in with OAuth, with one plain header
   * that names the plugin as the client, so the server offers it the capture tools.
   * Simulates: flow 10, step 3 (sign-in).
   * @see build/test/TESTING.md#flow-10-codex
   */
  it('connects to https://api.teamlib.ai/mcp as the plugin client', async () => {
    const config = await jsonRead<{ mcpServers: Record<string, Record<string, unknown>> }>(codexMcpConfigPath);

    expect(config.mcpServers).toEqual({ teamlib: { url: mcpUrl, http_headers: { 'X-Teamlib-Client': 'plugin' } } });
  });

  /**
   * The commands run only when the member asks for them: Codex never picks them on its own. Setup is the exception,
   * as in Claude: the agent may start it when Teamlib's tools fail or the member asks how to connect.
   * Simulates: flow 10, step 4 (the member's commands).
   * @see build/test/TESTING.md#flow-10-codex
   * @see https://developers.openai.com/codex/skills
   */
  it('keeps every command but setup out of implicit invocation', async () => {
    const policies = await Promise.all(
      commandNames.filter((name) => name !== 'setup').map((name) => readFile(join(repoRoot, codexPluginPath, 'skills', name, 'agents', 'openai.yaml'), 'utf8')),
    );

    expect(policies.filter((policy) => !/allow_implicit_invocation:\s*false/.test(policy))).toEqual([]);
  });

  /**
   * Setup tells the member to sign in right after install and to trust the Teamlib hooks once, after the
   * disclosure; Codex runs no plugin hook before that.
   * Simulates: flow 10, steps 3 and 5 (sign-in, then trust).
   * @see build/test/TESTING.md#flow-10-codex
   */
  it('tells the member to sign in right after install and to trust the hooks once', async () => {
    const { body } = await skillRead(codexSkillPath('setup'));
    const disclosure = body.search(/word for word[^.]*\.[^.]*every member of/i);
    const said = [body.includes('codex mcp login teamlib'), disclosure >= 0, body.indexOf('/hooks') > disclosure];

    expect(said).toEqual([true, true, true]);
  });

  /**
   * Codex marketplaces don't update by themselves: setup shows the manual update and the new trust it needs.
   * Simulates: flow 10, step 9 (updates).
   * @see build/test/TESTING.md#flow-10-codex
   */
  it('explains the manual update', async () => {
    const { body } = await skillRead(codexSkillPath('setup'));

    expect(body).toContain('codex plugin marketplace upgrade teamlib');
  });
});
