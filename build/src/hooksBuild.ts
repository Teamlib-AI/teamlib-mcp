import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { captureContractRead } from './captureContractRead.ts';
import { captureHooksBuild } from './captureHooksBuild.ts';
import { connectorRead } from './connectorRead.ts';
import { hookScriptsPath, hosts } from './constants.ts';
import { hookTextShellSafe } from './hookTextShellSafe.ts';
import { hookTextsRead } from './hookTextsRead.ts';
import { hookValues } from './hookValues.ts';
import { templateRender } from './templateRender.ts';
import type { Host } from './types.ts';

/** Every session start: a new one, a resumed one, after /clear and after compaction. */
const sessionStartMatcher = 'startup|resume|clear|compact';

/** The plugin's command hooks: event, script, and a limit in seconds well under the event's own. */
const scripts = [
  { event: 'SessionStart', file: 'session-start.sh', matcher: sessionStartMatcher, timeout: 5 },
  { event: 'Stop', file: 'checkpoint.sh', matcher: undefined, timeout: 5 },
  { event: 'SessionEnd', file: 'session-end.sh', matcher: undefined, timeout: 1 },
];

/**
 * Builds one host's plugin hooks: the session-start note, the checkpoint and the session end, each a POSIX shell
 * script from `shared/hooks/` with the shared hook texts filled in, run with `sh` so no other runtime is needed; and
 * the capture hooks (captureHooksBuild), which send each message and final answer to Teamlib. Claude Code and Codex
 * read the same hooks file shape and give the scripts the same input fields. The scripts read only their input, the
 * plugin's options and data folder, and the host's plugin settings (to spot the retired capture plugin); they call no
 * network: conversation text leaves the machine only through the capture hooks.
 * Used by: pluginBuild (flows 5, 6, 7 and 10).
 * @see build/test/TESTING.md#flow-6-session-start-note
 * @see build/test/TESTING.md#flow-7-checkpoint
 */
export async function hooksBuild(repoRoot: string, host: Host): Promise<Map<string, string>> {
  const { folder, rootVariable, legacyCaptureCheck } = hosts[host];
  const texts = await hookTextsRead(repoRoot, await hookValues(repoRoot, host));
  const scriptValues = {
    ...Object.fromEntries(Object.entries(texts).map(([key, text]) => [`text.${key}`, hookTextShellSafe(text, key)])),
    'legacy.check': legacyCaptureCheck,
  };

  const files = new Map<string, string>();
  const hooks: Record<string, unknown[]> = {};
  for (const { event, file, matcher, timeout } of scripts) {
    const source = `${hookScriptsPath}/${file}`;
    files.set(`${folder}/hooks/${file}`, templateRender(await readFile(join(repoRoot, source), 'utf8'), scriptValues, source));
    const handler = { type: 'command', command: `sh "${rootVariable}/hooks/${file}"`, timeout };
    hooks[event] = [{ ...(matcher === undefined ? {} : { matcher }), hooks: [handler] }];
  }
  for (const [event, groups] of Object.entries(await captureHooksBuild(repoRoot, host))) hooks[event] = [...(hooks[event] ?? []), ...groups];

  const { tool } = await captureContractRead(repoRoot);
  const { server } = await connectorRead(repoRoot);
  const description = `Teamlib: session-start note, checkpoint, session end, and capture: each member message and the final answer go to ${tool} on the ${server} server, word for word.`;
  files.set(`${folder}/hooks/hooks.json`, `${JSON.stringify({ description, hooks }, null, 2)}\n`);
  return files;
}
