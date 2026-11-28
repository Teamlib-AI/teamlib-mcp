/**
 * Takes one version's entry out of a platform's CHANGELOG: the lines under its `## X.Y.Z` heading, up to the next
 * `## ` heading. Null when the CHANGELOG has no entry for that version.
 * Used by: the release step, for the GitHub release notes (flow 4, after step 4).
 * @see build/test/TESTING.md#flow-4-version-and-release
 */
export function changelogEntryRead(changelog: string, version: string): string | null {
  const lines = changelog.split('\n');
  const start = lines.findIndex((line) => line === `## ${version}` || line.startsWith(`## ${version} `));
  if (start === -1) return null;
  const end = lines.findIndex((line, index) => index > start && line.startsWith('## '));
  return lines.slice(start + 1, end === -1 ? undefined : end).join('\n').trim();
}
