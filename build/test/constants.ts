import { join } from 'node:path';

/** The repo root: every check reads the repo from here, as CI does. */
export const repoRoot = join(import.meta.dirname, '..', '..');

/** The build package, where the pinned Claude Code CLI is installed. */
export const buildRoot = join(import.meta.dirname, '..');

/** Where Claude looks for the marketplace file; fixed by Claude, not by us. */
export const marketplacePath = '.claude-plugin/marketplace.json';

/** The Claude plugin folder that the marketplace entry points at. */
export const claudePluginPath = 'platforms/claude';

/** The Claude plugin manifest: the only place the Claude version lives. */
export const claudeManifestPath = 'platforms/claude/.claude-plugin/plugin.json';

/** The Claude plugin's MCP config, at the plugin root as Claude reads it. */
export const claudeMcpConfigPath = 'platforms/claude/.mcp.json';

/** The public MCP endpoint from the API surface plan (not live yet). */
export const mcpUrl = 'https://api.teamlib.ai/mcp';

/**
 * The seven tools Teamlib-AI/teamlib main serves at `/mcp`, by their canonical names, in the order of the API surface
 * plan's list (section 2): the MVP four and the Next three. `docs/api/2026-11-28-mcp-tools.md` on main.
 */
export const liveToolNames = [
  'list_libraries',
  'list_entries',
  'read_entry',
  'write_entry',
  'search_catalog',
  'archive_entry',
  'create_library',
];

/** The Claude plugin's hook configuration, where Claude reads it. */
export const claudeHooksPath = 'platforms/claude/hooks/hooks.json';

/**
 * The twenty tools Teamlib-AI/teamlib main serves at `/mcp` (`apiTools` on main, 2026-12-09), sorted: the seven
 * the plugin started with and thirteen more, nine of them not in the API surface plan's table.
 */
export const servedToolNames = [
  'archive_entry',
  'create_library',
  'link_entries',
  'list_entries',
  'list_entry_links',
  'list_entry_versions',
  'list_facts',
  'list_libraries',
  'list_members',
  'list_organizations',
  'read_entries',
  'read_entry',
  'read_entry_version',
  'read_library',
  'read_organization',
  'rename_library',
  'restore_entry_version',
  'search_catalog',
  'unlink_entries',
  'write_entry',
];

/** The capture plugin's folder, its manifest and its hooks, where Claude reads them. */
export const capturePluginPath = 'platforms/claude-capture';

export const captureManifestPath = 'platforms/claude-capture/.claude-plugin/plugin.json';

export const captureHooksPath = 'platforms/claude-capture/hooks/hooks.json';

/** The capture plugin's name: installed as teamlib-capture@teamlib, disabled to pause capture. */
export const capturePluginName = 'teamlib-capture';

/**
 * The member's one install line for Claude Code, as INSTALL.md gives it: installing the capture plugin installs
 * teamlib with it as its dependency. The tests swap the last word, the marketplace source, for a copy of this repo.
 */
export const claudeInstallLine = 'claude plugin install teamlib-capture --marketplace Teamlib-AI/teamlib-mcp';

/** The install guide, the only place with install steps. */
export const installGuidePath = 'INSTALL.md';

/** The one shared definition of the capture contract with the server (tool names and arguments). */
export const captureContractPath = 'shared/capture.json';

/** The Claude plugin's manifest key of the server the capture hooks call, as hooks name it. */
export const captureServerName = 'plugin:teamlib:teamlib';

/** The generated skills, by name; Claude shows each as teamlib:<name> and offers it as /teamlib:<name>. */
export const skillPath = (name: string): string => `platforms/claude/skills/${name}/SKILL.md`;

/** The commands the build brief asks for, each a skill the member runs as /teamlib:<name>. */
export const commandNames = ['setup', 'search', 'status', 'help', 'pause', 'resume'];

/** The generated Claude librarian skill. */
export const librarianSkillPath = 'platforms/claude/skills/librarian/SKILL.md';

/** The generated Claude setup skill. */
export const setupSkillPath = 'platforms/claude/skills/setup/SKILL.md';

/** The canonical tool list mirrored in shared/ (phase 1). */
export const toolMirrorPath = 'shared/tools.json';

/** Claude names the plugin's MCP tools `mcp__plugin_<plugin>_<server>__<tool>`; plugin and server are `teamlib`. */
export const claudeToolPrefix = 'mcp__plugin_teamlib_teamlib__';

/** The librarian skill as Claude shows it, namespaced under the plugin. */
export const librarianSkillName = 'teamlib:librarian';

/** Claude Code's cap on one hook's added context; longer text is cut to a preview (hooks reference). */
export const hookContextLimit = 10_000;
