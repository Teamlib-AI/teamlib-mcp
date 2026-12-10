import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';

import { toolListSource, toolMirrorPath } from './constants.ts';
import { servedToolsList } from './servedToolsList.ts';
import { teamlibCheckout } from './teamlibCheckout.ts';
import { toolMirrorBuild } from './toolMirrorBuild.ts';
import { toolTableParse } from './toolTableParse.ts';
import type { TeamlibCheckout } from './types.ts';

// `pnpm tools:sync [teamlib checkout]`: refreshes shared/tools.json from Teamlib-AI/teamlib main, the only way that
// file changes. It joins the API surface plan's canonical tool names with the public MCP server's own tools/list
// (descriptions and schemas exactly as served). With no argument it clones main with `gh` into a temporary folder and
// installs the server's dependencies; with a path it reads that checkout, which needs `pnpm install` done. The mirror
// records the commit it was read from. Commit the result with a version bump if texts change.
const repoRoot = join(import.meta.dirname, '..', '..');
const { repo, ref, planPath, heading, serverModulePath } = toolListSource;
const localCheckout = process.argv[2];

const checkout: TeamlibCheckout =
  localCheckout === undefined ? await teamlibCheckout() : { root: resolve(localCheckout), remove: async () => {} };
try {
  const commit = (await promisify(execFile)('git', ['-C', checkout.root, 'rev-parse', 'HEAD'])).stdout.trim();
  // A local checkout may be a branch ahead of main, such as a server PR's head; the mirror names it.
  const branch = localCheckout === undefined ? ref : (await promisify(execFile)('git', ['-C', checkout.root, 'rev-parse', '--abbrev-ref', 'HEAD'])).stdout.trim();
  const canonical = toolTableParse(await readFile(join(checkout.root, planPath), 'utf8'), heading);
  const served = await servedToolsList(checkout.root);
  const mirror = {
    about: 'Mirror of the canonical tools and the live server\'s tools/list. Never edit by hand: run `pnpm tools:sync`.',
    source: {
      repo,
      ref: branch,
      commit,
      plan: `https://github.com/${repo}/blob/${commit}/${planPath}#canonical-tool-names`,
      server: `https://github.com/${repo}/blob/${commit}/${serverModulePath}`,
    },
    instructions: served.instructions,
    tools: toolMirrorBuild(canonical, served),
  };
  await writeFile(join(repoRoot, toolMirrorPath), `${JSON.stringify(mirror, null, 2)}\n`);
  console.log(`${toolMirrorPath}: ${mirror.tools.length} tools, ${served.tools.length} live, from ${repo}@${commit}`);
} finally {
  await checkout.remove();
}
