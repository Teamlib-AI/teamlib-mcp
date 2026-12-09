// Fixed names and paths of the build. Flows: ../test/TESTING.md.

/** Where the hand-written shared sources live, repo-relative. */
export const sharedPath = 'shared';

/** The shared connector: server name, URL, display name, description, privacy line. */
export const connectorPath = 'shared/connector.json';

/** The shared skills, one folder per skill, each with a platform-neutral `SKILL.md`. */
export const sharedSkillsPath = 'shared/skills';

/** The Claude plugin folder, as the marketplace entry names it. */
export const claudeFolder = 'platforms/claude';

/**
 * The parts of the Claude plugin folder the build owns, relative to that folder. Everything else in it (manifest,
 * README, CHANGELOG) is written by hand.
 */
export const claudeGeneratedRoots = ['.mcp.json', 'skills', 'hooks'];

/** The Claude capture plugin: a second plugin, so that disabling it pauses capture and keeps everything else. */
export const captureFolder = 'platforms/claude-capture';

/** What the build owns in the capture plugin: its hooks and the session-start notice they print. */
export const captureGeneratedRoots = ['hooks'];

/** The capture plugin's manifest, read for the version the capture hooks send as their client. */
export const captureManifestPath = 'platforms/claude-capture/.claude-plugin/plugin.json';

/** The capture plugin's name: setup installs it as teamlib-capture@teamlib, pause disables it. */
export const capturePluginName = 'teamlib-capture';

/** The plugin whose MCP server the capture hooks call; hooks name a plugin's server `plugin:<plugin>:<server>`. */
export const claudePluginName = 'teamlib';

/** The shared hook scripts (POSIX sh templates), written once for every platform that runs command hooks. */
export const hookScriptsPath = 'shared/hooks';

/** The shared hook texts, written once for every platform that runs hooks. */
export const hookTextsPath = 'shared/hooks/texts.json';

/** Claude names a plugin's MCP tools `mcp__plugin_<plugin>_<server>__<tool>`; plugin and server are both `teamlib`. */
export const claudeToolPrefix = 'mcp__plugin_teamlib_teamlib__';

/** File names a directory walk never reports: operating-system clutter, not repo content. */
export const ignoredFileNames = ['.DS_Store'];

/** The tool mirror: the canonical list joined with the live server's tools; written only by `pnpm tools:sync`. */
export const toolMirrorPath = 'shared/tools.json';

/**
 * Where the sync step reads the tools, all on Teamlib-AI/teamlib main: the API surface plan's section "Canonical tool
 * names" gives every tool's name and phase; the public API's MCP server gives the live tools' titles, descriptions
 * and schemas, from its own `tools/list`. The server is created from its module with no database or sign-in, which
 * listing tools never touches.
 */
export const toolListSource = {
  repo: 'Teamlib-AI/teamlib',
  ref: 'main',
  planPath: 'docs/plans/2026-11-27-api-surface/PLAN.md',
  heading: '## 2. Canonical tool names',
  mcpPackage: '@teamlib/mcp',
  mcpPackagePath: 'packages/mcp',
  serverModulePath: 'packages/mcp/src/apiServer/apiServerCreate.ts',
};

/** The latest API phase whose tools the plugin may name: Next, since teamlib main serves the Next tools. */
export const pluginTargetPhase = 'next';

/**
 * API phases in shipping order, so a tool's phase can be compared with the plugin's target. `served` comes first: a
 * tool the server serves but the plan's table does not name is live now.
 */
export const toolPhases = ['served', 'mvp', 'next', 'later'] as const;

/** The folders whose texts may name tools: the shared sources and every platform package. */
export const toolTextRoots = ['shared', 'platforms'];

/** The folders members install from: the marketplace file, the shared sources and every platform package. */
export const installedRoots = ['.claude-plugin', 'shared', 'platforms'];

/**
 * Text that is a secret or carries one, in any installed file: an Authorization header or field, a bearer token,
 * and the token shapes of the services near Teamlib (GitHub, Anthropic, AWS, Slack, Neon, JSON web tokens, private
 * keys). Prose such as "no `Authorization` header" does not match; a header value does.
 */
export const secretPatterns = [
  /\bauthorization["']?\s*[:=]/i,
  /\bbearer\s+[A-Za-z0-9._~+/-]{8,}/i,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}/,
  /\bgithub_pat_[A-Za-z0-9_]{30,}/,
  /\bsk-(?:ant-)?[A-Za-z0-9_-]{20,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bxox[abposr]-[A-Za-z0-9-]{10,}/,
  /\bnapi_[A-Za-z0-9]{40,}/,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
];

/** JSON keys that carry credentials. A plugin's MCP config has no `headers` at all: one would switch OAuth off. */
export const secretJsonKeys = /^(?:headers|authorization|api[-_]?key|x-api-key|access[-_]?token|token|secret|password)$/i;

/** Every platform with a folder in `platforms/`. */
export const platforms = ['claude', 'claude-capture', 'codex', 'cursor', 'chatgpt', 'gemini'] as const;

/** The marketplace file at the repo root, where Claude looks for it. */
export const marketplacePath = '.claude-plugin/marketplace.json';

/** Each built platform's manifest, the one file that holds its version, and its member-facing changelog. */
export const builtPlatforms = {
  claude: {
    manifestPath: 'platforms/claude/.claude-plugin/plugin.json',
    changelogPath: 'platforms/claude/CHANGELOG.md',
  },
  'claude-capture': {
    manifestPath: 'platforms/claude-capture/.claude-plugin/plugin.json',
    changelogPath: 'platforms/claude-capture/CHANGELOG.md',
  },
};

/** A release tag: `<platform>-vX.Y.Z`. */
export const releaseTagPattern = /^([a-z]+(?:-[a-z]+)*)-v(\d+\.\d+\.\d+)$/;

/** The capture contract with the server: the capture tool and the pause, status and turn tools it assumes. */
export const captureContractPath = 'shared/capture.json';
