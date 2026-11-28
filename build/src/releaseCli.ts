import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { buildCheck } from './buildCheck.ts';
import { builtPlatforms } from './constants.ts';
import { changelogEntryRead } from './changelogEntryRead.ts';
import { releaseTagCheck } from './releaseTagCheck.ts';
import { releaseTagRead } from './releaseTagRead.ts';

// `node build/src/releaseCli.ts <tag> <notes file>`: CI on a pushed release tag. Refuses a tag that names no built
// platform, a tag whose version is not the manifest's, committed files that differ from the build, and a version
// without a CHANGELOG entry. Otherwise writes the entry to <notes file> and prints the release title.
const repoRoot = join(import.meta.dirname, '..', '..');
const [tag, notesPath] = process.argv.slice(2);
if (tag === undefined || notesPath === undefined) throw new Error('Usage: releaseCli.ts <tag> <notes file>');

const release = releaseTagRead(tag);
if (release === null) throw new Error(`${tag} names no built platform, so it releases nothing`);
const manifest = JSON.parse(await readFile(join(repoRoot, release.manifestPath), 'utf8')) as { version: string };

const mismatch = releaseTagCheck(tag, manifest.version);
if (mismatch !== null) {
  throw new Error(`${tag} says ${mismatch.tagVersion}, but ${release.manifestPath} says ${mismatch.manifestVersion}`);
}
const differing = await buildCheck(repoRoot);
if (differing.length > 0) throw new Error(`Committed files differ from the build: ${differing.join(', ')}`);

const { changelogPath } = builtPlatforms[release.platform as keyof typeof builtPlatforms];
const notes = changelogEntryRead(await readFile(join(repoRoot, changelogPath), 'utf8'), release.version);
if (notes === null) throw new Error(`${changelogPath} has no entry "## ${release.version}"`);

await writeFile(notesPath, `${notes}\n`);
console.log(`${release.platform} ${release.version}`);
