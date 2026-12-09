import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { claudeHookValues } from './claudeHookValues.ts';
import { claudeFolder, hookScriptsPath } from './constants.ts';
import { hookTextShellSafe } from './hookTextShellSafe.ts';
import { hookTextsRead } from './hookTextsRead.ts';
import { templateRender } from './templateRender.ts';

/** Every session start: a new one, a resumed one, after /clear and after compaction. */
const sessionStartMatcher = 'startup|resume|clear|compact';

/** The teamlib plugin's command hooks: event, script, and a limit in seconds well under the event's own. */
const scripts = [
  { event: 'SessionStart', file: 'session-start.sh', matcher: sessionStartMatcher, timeout: 5 },
  { event: 'Stop', file: 'checkpoint.sh', matcher: undefined, timeout: 5 },
  { event: 'SessionEnd', file: 'session-end.sh', matcher: undefined, timeout: 1 },
];

/**
 * Builds the teamlib plugin's own hooks: the session-start note, the checkpoint and the session end, each a POSIX
 * shell script from `shared/hooks/` with the shared hook texts filled in, run with `sh` so no other runtime is
 * needed. They read only their input, the plugin's options and data folder, and call no network: conversation text
 * leaves the machine only through the capture plugin.
 * Used by: claudeBuild (flows 6 and 7).
 * @see build/test/TESTING.md#flow-6-session-start-note
 * @see build/test/TESTING.md#flow-7-checkpoint
 */
export async function claudeHooksBuild(repoRoot: string): Promise<Map<string, string>> {
  const texts = await hookTextsRead(repoRoot, await claudeHookValues(repoRoot));
  const textValues = Object.fromEntries(Object.entries(texts).map(([key, text]) => [`text.${key}`, hookTextShellSafe(text, key)]));

  const files = new Map<string, string>();
  const hooks: Record<string, unknown[]> = {};
  for (const { event, file, matcher, timeout } of scripts) {
    const source = `${hookScriptsPath}/${file}`;
    files.set(`${claudeFolder}/hooks/${file}`, templateRender(await readFile(join(repoRoot, source), 'utf8'), textValues, source));
    const handler = { type: 'command', command: `sh "\${CLAUDE_PLUGIN_ROOT}/hooks/${file}"`, timeout };
    hooks[event] = [{ ...(matcher === undefined ? {} : { matcher }), hooks: [handler] }];
  }
  const description = 'Teamlib: session-start note, checkpoint and session end. Local only: no hook here sends conversation text.';
  files.set(`${claudeFolder}/hooks/hooks.json`, `${JSON.stringify({ description, hooks }, null, 2)}\n`);
  return files;
}
