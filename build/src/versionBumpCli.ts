import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { builtPlatforms } from './constants.ts';
import { gitRun } from './gitRun.ts';
import type { Platform } from './types.ts';
import { versionBumpCheck } from './versionBumpCheck.ts';

// `node build/src/versionBumpCli.ts <base>`: CI check 3 on every PR. For each built platform, refuses built files
// changed since <base> (such as origin/main) without a new version in the platform's manifest. A platform whose
// manifest does not exist at <base> is new, so its first version needs no bump.
const repoRoot = join(import.meta.dirname, '..', '..');
const base = process.argv[2];
if (base === undefined) throw new Error('Usage: versionBumpCli.ts <base ref>');

const diff = await gitRun(repoRoot, ['diff', '--name-only', `${base}...HEAD`]);
if (diff === null) throw new Error(`git could not diff ${base}...HEAD; fetch the base first`);
const changedFiles = diff.split('\n').filter(Boolean);
let failed = false;

for (const [platform, { manifestPath }] of Object.entries(builtPlatforms)) {
  const before = await gitRun(repoRoot, ['show', `${base}:${manifestPath}`]);
  if (before === null) continue;
  const versionOf = (json: string): string => (JSON.parse(json) as { version: string }).version;
  const after = await readFile(join(repoRoot, manifestPath), 'utf8');
  const change = { platform: platform as Platform, changedFiles, versionBefore: versionOf(before), versionAfter: versionOf(after) };

  for (const problem of versionBumpCheck(change)) {
    failed = true;
    console.error(`${problem.platform}: built files changed but ${manifestPath} still says ${change.versionAfter}; bump it and add a CHANGELOG entry`);
  }
}
process.exitCode = failed ? 1 : 0;
