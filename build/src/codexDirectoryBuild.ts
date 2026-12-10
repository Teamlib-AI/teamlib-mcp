import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { connectorRead } from './connectorRead.ts';
import { codexDirectoryFolder, codexDirectorySkippedSkills, codexManifestPath } from './constants.ts';
import { mcpConfig } from './mcpConfig.ts';
import { skillsBuild } from './skillsBuild.ts';
import { skillValues } from './skillValues.ts';
import type { PlatformBuild } from './types.ts';

/**
 * Builds the hook-free variant of the Codex teamlib plugin for the public plugin directory, which takes no package
 * with lifecycle hooks: the Codex manifest without any hooks entry, the MCP config, and the skills built with the
 * `codex-directory` fragments where they differ from Codex's, without pause and resume. The whole folder is a build
 * output: its source is the Codex plugin and `shared/`.
 * Used by: platformsBuild (flow 10, variation A).
 * @see build/test/TESTING.md#flow-10-codex
 * @see https://developers.openai.com/codex/plugins/build
 */
export async function codexDirectoryBuild(repoRoot: string): Promise<PlatformBuild> {
  const connector = await connectorRead(repoRoot);
  const { hooks: _hooks, ...manifest } = JSON.parse(await readFile(join(repoRoot, codexManifestPath), 'utf8')) as Record<string, unknown>;
  const files = new Map<string, string>([
    [`${codexDirectoryFolder}/.codex-plugin/plugin.json`, `${JSON.stringify(manifest, null, 2)}\n`],
    [`${codexDirectoryFolder}/.mcp.json`, mcpConfig('codex', connector.server, connector.url)],
  ]);
  const values = await skillValues(repoRoot, 'codex');
  const skills = await skillsBuild(repoRoot, 'codex-directory', values, { fallback: 'codex', skip: codexDirectorySkippedSkills });
  for (const [path, content] of skills) {
    files.set(`${codexDirectoryFolder}/skills/${path}`, content);
    if (/^disable-model-invocation: true$/m.test(content)) {
      files.set(`${codexDirectoryFolder}/skills/${path.replace(/SKILL\.md$/, 'agents/openai.yaml')}`, 'policy:\n  allow_implicit_invocation: false\n');
    }
  }
  return { generatedRoots: [codexDirectoryFolder], files };
}
