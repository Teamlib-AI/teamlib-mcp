/**
 * The environment of every CLI call in the tests: a throwaway config folder, the fake model and a placeholder key it
 * accepts, and no telemetry or other traffic that would leave the machine. The machine's own sign-in is left out.
 * Used by: sessionPlay and claudeInstallPlay.
 */
export function claudeEnv(configDir: string, modelUrl = 'http://127.0.0.1:9'): NodeJS.ProcessEnv {
  const { ANTHROPIC_AUTH_TOKEN: _token, CLAUDE_CODE_OAUTH_TOKEN: _oauth, ...rest } = process.env;
  return {
    ...rest,
    CLAUDE_CONFIG_DIR: configDir,
    ANTHROPIC_BASE_URL: modelUrl,
    ANTHROPIC_API_KEY: 'placeholder-for-the-fake-model',
    DISABLE_TELEMETRY: '1',
    DISABLE_AUTOUPDATER: '1',
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
  };
}
