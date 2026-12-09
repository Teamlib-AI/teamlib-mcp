import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { sharedSkillsPath } from './constants.ts';
import { templateRender } from './templateRender.ts';
import type { TemplateValues } from './types.ts';

/** A skill file opens with YAML frontmatter, which must stay first; the generated notice goes right after it. */
const frontmatterPattern = /^---\n[\s\S]*?\n---\n/;

/**
 * Builds every shared skill for one platform. Each `shared/skills/<skill>/SKILL.md` is filled with the platform's
 * values, and the platform's fragments next to it (`<name>.<platform>.md`) fill its `{{fragment.<name>}}`
 * placeholders, so platform-only wording stays in `shared/` too. A variant platform names a `fallback` whose
 * fragments fill what it has none of, and `skip` leaves skills out. Returns the output path inside the platform's
 * skills folder (`<skill>/SKILL.md`) to its content.
 * Used by: pluginBuild, codexDirectoryBuild and genericBuild (flow 2, step 1).
 * @see build/test/TESTING.md#flow-2-build-check
 */
export async function skillsBuild(
  repoRoot: string,
  platform: string,
  values: TemplateValues,
  { fallback, skip = [] }: { fallback?: string; skip?: string[] } = {},
): Promise<Map<string, string>> {
  const skills = new Map<string, string>();
  const skillNames = (await readdir(join(repoRoot, sharedSkillsPath), { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && !skip.includes(entry.name))
    .map((entry) => entry.name)
    .toSorted();

  for (const skillName of skillNames) {
    const skillPath = `${sharedSkillsPath}/${skillName}`;
    const fallbackFragments = fallback === undefined ? {} : await fragmentsRead(repoRoot, skillPath, fallback, values);
    const fragments = { ...fallbackFragments, ...(await fragmentsRead(repoRoot, skillPath, platform, values)) };
    const source = await readFile(join(repoRoot, skillPath, 'SKILL.md'), 'utf8');
    const rendered = templateRender(source, { ...values, ...fragments }, `${skillPath}/SKILL.md`);
    skills.set(`${skillName}/SKILL.md`, noticeAdd(rendered, `${skillPath}/SKILL.md`));
  }
  return skills;
}

/**
 * Reads one skill's fragments for the platform, rendered, as `fragment.<name>` values without their final newline.
 * Used by: skillsBuild.
 * @see build/test/TESTING.md#flow-2-build-check
 */
async function fragmentsRead(repoRoot: string, skillPath: string, platform: string, values: TemplateValues): Promise<TemplateValues> {
  const suffix = `.${platform}.md`;
  const fragments: TemplateValues = {};
  for (const fileName of (await readdir(join(repoRoot, skillPath))).filter((name) => name.endsWith(suffix)).toSorted()) {
    const text = await readFile(join(repoRoot, skillPath, fileName), 'utf8');
    fragments[`fragment.${fileName.slice(0, -suffix.length)}`] = templateRender(text, values, `${skillPath}/${fileName}`).trimEnd();
  }
  return fragments;
}

/**
 * Puts a one-line notice after the frontmatter of a generated skill, so whoever opens the file knows where to edit.
 * Used by: skillsBuild.
 * @see build/test/TESTING.md#flow-2-build-check
 */
function noticeAdd(skill: string, sourcePath: string): string {
  const frontmatter = frontmatterPattern.exec(skill)?.[0];
  if (frontmatter === undefined) throw new Error(`${sourcePath}: a skill must start with YAML frontmatter`);
  const notice = `\n<!-- Generated from ${sourcePath} by \`pnpm build\`. Edit that file, not this one. -->\n`;
  return frontmatter + notice + skill.slice(frontmatter.length);
}
