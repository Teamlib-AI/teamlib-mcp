import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { skillsZip } from './skillsZip.ts';

// `node build/src/skillsZipCli.ts <folder>`: the skills workflow on main. Writes the skills download (one zip per
// generic skill and their bundle) into <folder> and lists what it wrote; the workflow uploads them to the release.
const repoRoot = join(import.meta.dirname, '..', '..');
const [outPath] = process.argv.slice(2);
if (outPath === undefined) throw new Error('Usage: skillsZipCli.ts <folder>');

await mkdir(outPath, { recursive: true });
for (const [name, bytes] of await skillsZip(repoRoot)) {
  await writeFile(join(outPath, name), bytes);
  console.log(join(outPath, name));
}
