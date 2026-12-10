import { mkdirSync } from 'node:fs';

/**
 * The environment of every Codex command in the tests: a throwaway Codex home and home folder, so neither the
 * machine's Codex sign-in nor its own plugins, skills or hooks take part, and no OpenAI key.
 * Codex refuses a CODEX_HOME that does not exist, so it is made here.
 * Used by: codexSessionPlay and codexInstallPlay.
 */
export function codexEnv(homeDir: string, extra: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
  mkdirSync(`${homeDir}/.codex`, { recursive: true });
  const { OPENAI_API_KEY: _key, CODEX_API_KEY: _codexKey, ...rest } = process.env;
  return { ...rest, HOME: homeDir, CODEX_HOME: `${homeDir}/.codex`, ...extra };
}
