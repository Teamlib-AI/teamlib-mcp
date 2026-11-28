import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { toolMirrorPath } from './constants.ts';
import type { CanonicalTool } from './types.ts';

/**
 * Reads the canonical tool list mirrored in `shared/tools.json`: each tool's name, phase and when-to-call sentence.
 * Used by: the tool-name check (flow 3, step 1).
 * @see build/test/TESTING.md#flow-3-tool-names
 * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#21-where-the-tool-list-comes-from
 */
export async function toolMirrorRead(repoRoot: string): Promise<CanonicalTool[]> {
  const mirror = JSON.parse(await readFile(join(repoRoot, toolMirrorPath), 'utf8')) as { tools: CanonicalTool[] };
  return mirror.tools;
}
