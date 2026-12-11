// Fixed names and paths of the build. Flows: ../test/TESTING.md.

/** Where the hand-written shared sources live, repo-relative. */
export const sharedPath = 'shared';

/** The shared connector: server name, URL, display name, description, privacy line. */
export const connectorPath = 'shared/connector.json';

/** The shared skills, one folder per skill, each with a platform-neutral `SKILL.md`. */
export const sharedSkillsPath = 'shared/skills';

/** The capture plugin's name on every host: setup turns it on, pause turns it off. */
export const capturePluginName = 'teamlib-capture';

/**
 * Each agent host that gets the plugin pair, `teamlib` and `teamlib-capture`, built from the same shared texts and
 * hook scripts. What differs: folders, how a host names the plugin's MCP tools and server, how a member types a
 * command, the MCP config's shape, and where the checkpoint is switched.
 */
export const hosts = {
  claude: {
    /** The teamlib plugin folder; the build owns `generatedRoots` in it, the manifest, README and CHANGELOG are hand-written. */
    folder: 'platforms/claude',
    generatedRoots: ['.mcp.json', 'skills', 'hooks'],
    captureFolder: 'platforms/claude-capture',
    captureManifestPath: 'platforms/claude-capture/.claude-plugin/plugin.json',
    /** Claude names a plugin's MCP tools `mcp__plugin_<plugin>_<server>__<tool>`; plugin and server are both `teamlib`. */
    toolPrefix: 'mcp__plugin_teamlib_teamlib__',
    /** How the capture hooks name the teamlib plugin's server: `plugin:<plugin>:<server>`. */
    hookServer: 'plugin:teamlib:teamlib',
    /** The plugin root in a hook command; Claude Code fills it in. */
    rootVariable: '${CLAUDE_PLUGIN_ROOT}',
    commandPrefix: '/teamlib:',
    /** The line that removes the capture plugin for good. */
    captureRemove: 'claude plugin uninstall teamlib-capture@teamlib',
    /** The plugin server's one-time sign-in, in plain text (hook texts are shell-quoted, so no backticks). */
    signIn: '/mcp, then plugin:teamlib:teamlib, then Authenticate',
    /** Teamlib tools a member may have besides the plugin's own. */
    otherTeamlib: 'a claude.ai Teamlib connector',
    checkpointSwitch: '/config, Teamlib',
  },
  codex: {
    folder: 'platforms/codex',
    generatedRoots: ['.mcp.json', 'skills', 'hooks'],
    captureFolder: 'platforms/codex-capture',
    captureManifestPath: 'platforms/codex-capture/.codex-plugin/plugin.json',
    /** Codex puts a server's tools in the namespace `mcp__<server>`, as `mcp__<server>__<tool>`. */
    toolPrefix: 'mcp__teamlib__',
    /** Codex hooks name a plugin's server by its own key. */
    hookServer: 'teamlib',
    /** Codex sets PLUGIN_ROOT for a plugin's hook commands; the shell fills it in. */
    rootVariable: '${PLUGIN_ROOT}',
    commandPrefix: '$teamlib:',
    captureRemove: 'codex plugin remove teamlib-capture@teamlib',
    signIn: 'codex mcp login teamlib, in a terminal',
    otherTeamlib: 'a Teamlib server added to Codex another way',
    checkpointSwitch: 'disable the Teamlib Stop hook in /hooks',
  },
} as const;

/** The hook-free variant of the Codex plugin for the public plugin directory, built from the Codex plugin. */
export const codexDirectoryFolder = 'platforms/codex-directory';

/** The Codex plugin's manifest, the base of the directory variant's. */
export const codexManifestPath = 'platforms/codex/.codex-plugin/plugin.json';

/** Skills the directory variant leaves out: without capture there is nothing to pause or resume. */
export const codexDirectorySkippedSkills = ['pause', 'resume'];

/** The generic entry point for any other agent: one instruction file and the skills with plain tool names. */
export const genericFolder = 'platforms/generic';

/** The generic instruction file's source. */
export const genericSetupSourcePath = 'shared/generic/SETUP.md';

/** Skills the generic entry point leaves out: its SETUP.md does setup, pause and resume. */
export const genericSkippedSkills = ['setup', 'pause', 'resume'];

/** The setup skill, whose global instructions block the generic SETUP.md offers too. */
export const setupSkillSourcePath = 'shared/skills/setup/SKILL.md';

/** The shared hook scripts (POSIX sh templates), written once for every platform that runs command hooks. */
export const hookScriptsPath = 'shared/hooks';

/** The shared hook texts, written once for every platform that runs hooks. */
export const hookTextsPath = 'shared/hooks/texts.json';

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
  /** Every tool definition of the server, hidden ones included, and the factory that lists them. */
  toolsModulePath: 'packages/mcp/src/apiServer/apiTools.ts',
  toolServerModulePath: 'packages/mcp/src/tool/toolServerCreate.ts',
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
export const installedRoots = ['.claude-plugin', '.agents', 'shared', 'platforms'];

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
export const platforms = ['claude', 'claude-capture', 'codex', 'codex-capture', 'codex-directory', 'generic', 'cursor', 'chatgpt', 'gemini'] as const;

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
  codex: {
    manifestPath: 'platforms/codex/.codex-plugin/plugin.json',
    changelogPath: 'platforms/codex/CHANGELOG.md',
  },
  'codex-capture': {
    manifestPath: 'platforms/codex-capture/.codex-plugin/plugin.json',
    changelogPath: 'platforms/codex-capture/CHANGELOG.md',
  },
};

/** A release tag: `<platform>-vX.Y.Z`. */
export const releaseTagPattern = /^([a-z]+(?:-[a-z]+)*)-v(\d+\.\d+\.\d+)$/;

/** The capture contract with the server: the capture tool and the pause, status and turn tools it assumes. */
export const captureContractPath = 'shared/capture.json';

/** Which tools Teamlib lists, and the find and run tools that reach the rest (server PR 273). */
export const toolListPath = 'shared/toolList.json';
