import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { codexCliRun } from './codexCliRun.ts';
import { codexEnv } from './codexEnv.ts';
import { captureContractPath, codexInstallLine, codexMcpConfigPath } from './constants.ts';
import { fakeResponsesStart } from './fakeResponsesStart.ts';
import { jsonRead } from './jsonRead.ts';
import { repoCopy } from './repoCopy.ts';
import { fakeAnswer } from './sessionPlay.ts';
import type { SessionStep } from './sessionPlay.ts';
import { teamlibStandInStart } from './teamlibStandInStart.ts';
import type { CaptureContract, StandInCall } from './types.ts';

/** What played Codex sessions left: the stand-in's calls, the model request bodies and the answers. */
export interface CodexPlayed {
  calls: StandInCall[];
  modelRequests: string[];
  answers: string[];
}

/** The model settings every run gets: the fake Responses API as a provider that needs no OpenAI sign-in. */
const providerArgs = (baseUrl: string): string[] => [
  '-c',
  'model_provider="fake"',
  '-c',
  `model_providers.fake={name="fake",base_url="${baseUrl}",wire_api="responses",requires_openai_auth=false}`,
  '-c',
  'model="gpt-5.5"',
];

/**
 * Plays Codex sessions with this repo's Codex plugins installed by the member's install line, at no cost: the pinned
 * CLI, a throwaway home, a local fake Responses API and the Teamlib stand-in in place of the `teamlib` server of a
 * copy of this repo. Each message is one new `codex exec` session; a pause step disables teamlib-capture in the
 * Codex config, as the pause command does, so the next session runs without it. Hooks run with
 * `--dangerously-bypass-hook-trust`, the headless stand-in for the member trusting them once in /hooks. `env` adds
 * variables the hooks see, such as a checkpoint interval.
 * Used by: the Codex specs.
 * @see build/test/TESTING.md#flow-10-codex
 */
export async function codexSessionPlay(steps: SessionStep[], env: NodeJS.ProcessEnv = {}): Promise<CodexPlayed> {
  const contract = await jsonRead<CaptureContract>(captureContractPath);
  const model = await fakeResponsesStart(fakeAnswer);
  const standIn = await teamlibStandInStart([contract.tool, 'list_organizations']);
  const copyRoot = await repoCopy();
  const homeDir = await mkdtemp(join(tmpdir(), 'teamlib-mcp-codex-'));
  const runEnv = codexEnv(homeDir, env);
  const answers: string[] = [];
  try {
    await writeFile(join(copyRoot, codexMcpConfigPath), JSON.stringify({ mcpServers: { teamlib: { url: standIn.url } } }));
    for (const command of codexInstallLine.split(' && ').filter((line) => !line.includes(' mcp login '))) {
      const args = command.split(' ').slice(1);
      await codexCliRun(args.map((arg) => (arg === 'Teamlib-AI/teamlib-mcp' ? copyRoot : arg)), runEnv);
    }
    for (const step of steps) {
      if ('pause' in step) {
        await capturePluginDisable(join(homeDir, '.codex', 'config.toml'));
        continue;
      }
      const args = ['exec', '--skip-git-repo-check', '--dangerously-bypass-hook-trust', '--json', ...providerArgs(model.baseUrl), step.message];
      const out = await codexCliRun(args, runEnv, homeDir);
      answers.push(...agentMessages(out));
    }
    return { calls: standIn.calls, modelRequests: model.requestBodies, answers };
  } finally {
    await standIn.stop();
    await model.stop();
    await rm(copyRoot, { recursive: true, force: true });
    await rm(homeDir, { recursive: true, force: true });
  }
}

/**
 * Sets teamlib-capture to disabled in the Codex config, the way the pause command does.
 * Used by: codexSessionPlay.
 */
async function capturePluginDisable(configPath: string): Promise<void> {
  const config = await readFile(configPath, 'utf8');
  const section = '[plugins."teamlib-capture@teamlib"]';
  const start = config.indexOf(section);
  if (start === -1) throw new Error(`${section} is not in the Codex config`);
  const end = config.indexOf('\n[', start + section.length);
  const rest = end === -1 ? '' : config.slice(end);
  await writeFile(configPath, `${config.slice(0, start)}${section}\nenabled = false\n${rest}`);
}

/**
 * The agent's messages in a `codex exec --json` output.
 * Used by: codexSessionPlay.
 */
function agentMessages(out: string): string[] {
  return out
    .split('\n')
    .filter((line) => line.startsWith('{'))
    .map((line) => JSON.parse(line) as { type?: string; item?: { type?: string; text?: string } })
    .filter((event) => event.type === 'item.completed' && event.item?.type === 'agent_message')
    .map((event) => event.item?.text ?? '');
}
