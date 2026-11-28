import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';

import { toolListSource, toolMirrorPath } from './constants.ts';
import { toolTableParse } from './toolTableParse.ts';

// `pnpm tools:sync [plan.md]`: refreshes shared/tools.json from the API surface plan's canonical tool names, the only
// way that file changes. With no argument it reads the plan from GitHub with `gh` (the member's own sign-in; the plan
// is in a private repo); with a path it reads a local copy. Commit the result with a version bump if texts change.
const repoRoot = join(import.meta.dirname, '..', '..');
const { repo, ref, path, heading } = toolListSource;
const localPlan = process.argv[2];

const markdown =
  localPlan === undefined
    ? (
        await promisify(execFile)('gh', [
          'api',
          '-H',
          'Accept: application/vnd.github.raw',
          `repos/${repo}/contents/${path}?ref=${encodeURIComponent(ref)}`,
        ])
      ).stdout
    : await readFile(localPlan, 'utf8');

const mirror = {
  about: 'Mirror of the canonical tool names. Never edit by hand: run `pnpm tools:sync`.',
  source: `https://github.com/${repo}/blob/${ref}/${path}#canonical-tool-names`,
  tools: toolTableParse(markdown, heading),
};
await writeFile(join(repoRoot, toolMirrorPath), `${JSON.stringify(mirror, null, 2)}\n`);
console.log(`${toolMirrorPath}: ${mirror.tools.length} tools`);
