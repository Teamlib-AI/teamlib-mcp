/**
 * The environment of every Codex command in the tests: a throwaway Codex home and home folder, so neither the
 * machine's Codex sign-in nor its own plugins, skills or hooks take part, and no OpenAI key.
 * Used by: codexSessionPlay and codexInstallPlay.
 */
export function codexEnv(homeDir: string, extra: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
  const { OPENAI_API_KEY: _key, CODEX_API_KEY: _codexKey, ...rest } = process.env;
  return { ...rest, HOME: homeDir, CODEX_HOME: `${homeDir}/.codex`, ...extra };
}
