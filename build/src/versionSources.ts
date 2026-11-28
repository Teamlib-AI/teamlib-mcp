import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { marketplacePath } from './constants.ts';
import { filesList } from './filesList.ts';
import type { Platform } from './types.ts';

/**
 * Lists every file that declares a version for one platform: each JSON file in `platforms/<platform>/` with a
 * top-level `version`, and the marketplace file when its entry for that folder carries one. For Claude that must be
 * the plugin manifest alone, since Claude reads the manifest's version first and two places could disagree.
 * Returns the files sorted and repo-relative.
 * Used by: the version tests and the release step (flow 4, step 1).
 * @see build/test/TESTING.md#flow-4-version-and-release
 * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#5-versioning-and-release-per-platform
 */
export async function versionSources(repoRoot: string, platform: Platform): Promise<string[]> {
  const folder = `platforms/${platform}`;
  const sources: string[] = [];

  for (const file of (await filesList(repoRoot, folder)).filter((path) => path.endsWith('.json'))) {
    const json = JSON.parse(await readFile(join(repoRoot, file), 'utf8')) as { version?: unknown };
    if (typeof json.version === 'string') sources.push(file);
  }

  const marketplace = await readFile(join(repoRoot, marketplacePath), 'utf8').catch(() => null);
  const entries = marketplace === null ? [] : (JSON.parse(marketplace) as { plugins?: unknown[] }).plugins ?? [];
  const entryHasVersion = entries.some((entry) => {
    const { source, version } = entry as { source?: unknown; version?: unknown };
    return source === `./${folder}` && version !== undefined;
  });
  if (entryHasVersion) sources.push(marketplacePath);
  return sources.toSorted();
}
