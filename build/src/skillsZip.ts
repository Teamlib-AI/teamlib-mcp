import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { zipSync, type Zippable } from 'fflate';

import { genericFolder, skillsDownload } from './constants.ts';
import { filesList } from './filesList.ts';

/** A fixed time for every zip entry (zip times are local), so the same skills give the same bytes on one runner. */
const entryTime = new Date(2026, 0, 1);

/** Unix modes in the zip, so an unzipped skill is readable (rw-r--r-- files, rwxr-xr-x folders). */
const fileAttributes = { os: 3, attrs: 0o100644 << 16, mtime: entryTime };
const folderAttributes = { os: 3, attrs: 0o40755 << 16, mtime: entryTime };

/**
 * Zips the generic skills for upload to a chat app: one zip per skill, `teamlib-<skill>.zip`, holding the skill's
 * folder named as the skill (the Claude app and ChatGPT take one skill per zip, its folder at the top), plus the
 * bundle `teamlib-skills.zip` holding those zips. Reads the committed skills, the build's output. Returns each file
 * name to its bytes.
 * Used by: skillsZipCli, which the skills workflow runs on main (flow 11, step 5).
 * @see build/test/TESTING.md#flow-11-generic-skills
 */
export async function skillsZip(repoRoot: string): Promise<Map<string, Uint8Array>> {
  const skillsPath = `${genericFolder}/skills`;
  const skillNames = (await readdir(join(repoRoot, skillsPath), { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .toSorted();
  const zips = new Map<string, Uint8Array>();
  for (const skillName of skillNames) {
    const entries: Zippable = { [`${skillName}/`]: [new Uint8Array(), folderAttributes] };
    for (const path of await filesList(repoRoot, `${skillsPath}/${skillName}`)) {
      entries[path.slice(skillsPath.length + 1)] = [await readFile(join(repoRoot, path)), fileAttributes];
    }
    zips.set(`teamlib-${skillName}.zip`, zipSync(entries, { level: 9 }));
  }
  const bundle: Zippable = Object.fromEntries([...zips].map(([name, bytes]) => [name, [bytes, fileAttributes]]));
  zips.set(skillsDownload.bundle, zipSync(bundle, { level: 0 }));
  return zips;
}
