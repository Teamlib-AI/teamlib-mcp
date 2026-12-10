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
export const claudeGeneratedRoots = ['.mcp.json', 'skills'];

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

/** API phases in shipping order, so a tool's phase can be compared with the plugin's target. */
export const toolPhases = ['mvp', 'next', 'later'] as const;

/** The folders whose texts may name tools: the shared sources and every platform package. */
export const toolTextRoots = ['shared', 'platforms'];
