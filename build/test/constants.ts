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
 * The seven tools the plugin started with, as Teamlib-AI/teamlib main serves them at `/mcp` (2026-12-10, after the
 * raw sessions stack): the MVP four and the Next three, `search_catalog` now served as `search`.
 */
export const liveToolNames = [
  'list_libraries',
  'list_entries',
  'read_entry',
  'write_entry',
  'search',
  'archive_entry',
  'create_library',
];

/** The Claude plugin's hook configuration, where Claude reads it. */
export const claudeHooksPath = 'platforms/claude/hooks/hooks.json';

/**
 * The thirty-five tools Teamlib-AI/teamlib serves the plugin at `/mcp` once PR 292 is in (2026-12-11), sorted: the
 * seven it lists (`search`, `read_entry`, `write_entry`, `save_turn`, `find_tools`, `exec_read_tool`,
 * `exec_write_tool`) and the twenty-eight it hides, which still run by name through `exec_read_tool` (those that only
 * read) or `exec_write_tool`: the capture tools, `write_facts` and every other tool.
 */
export const servedToolNames = [
  'annotate_session',
  'archive_entry',
  'create_library',
  'exec_read_tool',
  'exec_write_tool',
  'find_tools',
  'link_entries',
  'link_entry_to_turns',
  'list_entries',
  'list_entry_links',
  'list_entry_turns',
  'list_entry_versions',
  'list_facts',
  'list_libraries',
  'list_members',
  'list_organizations',
  'list_sessions',
  'pause_capture',
  'read_capture_status',
  'read_entries',
  'read_entry',
  'read_entry_version',
  'read_library',
  'read_organization',
  'read_session',
  'read_turn',
  'rename_library',
  'restore_entry_version',
  'resume_capture',
  'save_turn',
  'search',
  'unlink_entries',
  'unlink_entry_from_turns',
  'write_entry',
  'write_facts',
];

/**
 * The retired capture plugin's name (TMLIB-146: capture moved into `teamlib`); the session-start note tells a member
 * who still has it enabled how to remove it.
 */
export const legacyCapturePluginName = 'teamlib-capture';

/**
 * The one install line for Claude Code, as INSTALL.md gives it: the marketplace and the one plugin, capture
 * included. The tests swap the last word, the marketplace source, for a copy of this repo.
 */
export const claudeInstallLine = 'claude plugin install teamlib --marketplace Teamlib-AI/teamlib-mcp';

/** The install guide, the only place with install steps. */
export const installGuidePath = 'INSTALL.md';

/**
 * The line a chat app's member adds to custom instructions so the agent searches and saves without being asked: chat
 * apps have no hooks (founder's ChatGPT install, 2026-12-12). INSTALL.md and the generic status skill give it word for
 * word.
 */
export const customInstructionsLine =
  'Use Teamlib as our shared memory: before answering about past work, decisions, rules or how we do things, search Teamlib; ' +
  'whenever we settle a decision, rule, fix or useful fact, save it to Teamlib without asking me.';

/** The one shared definition of the capture contract with the server (tool names and arguments). */
export const captureContractPath = 'shared/capture.json';

/** How a Claude Code member signs the plugin's server in, once: the steps the texts name when no Teamlib tool works. */
export const claudeSignInSteps = ['/mcp', 'plugin:teamlib:teamlib', 'Authenticate'];

/** Which Teamlib tools the server lists and which an agent reaches through the two runners. */
export const toolListPath = 'shared/toolList.json';

/** The generated skills, by name; Claude shows each as teamlib:<name> and offers it as /teamlib:<name>. */
export const skillPath = (name: string): string => `platforms/claude/skills/${name}/SKILL.md`;

/** The member's commands, each a skill the member runs as /teamlib:<name>; no pause or resume (2026-12-11). */
export const commandNames = ['setup', 'search', 'status', 'help'];

/** The generated Claude librarian skill. */
export const librarianSkillPath = 'platforms/claude/skills/librarian/SKILL.md';

/** The generated Claude setup skill. */
export const setupSkillPath = 'platforms/claude/skills/setup/SKILL.md';

/** The built search command skill of the Claude plugin. */
export const searchSkillPath = 'platforms/claude/skills/search/SKILL.md';

/** The canonical tool list mirrored in shared/ (phase 1). */
export const toolMirrorPath = 'shared/tools.json';

/** Claude names the plugin's MCP tools `mcp__plugin_<plugin>_<server>__<tool>`; plugin and server are `teamlib`. */
export const claudeToolPrefix = 'mcp__plugin_teamlib_teamlib__';

/** The librarian skill as Claude shows it, namespaced under the plugin. */
export const librarianSkillName = 'teamlib:librarian';

/** Claude Code's cap on one hook's added context; longer text is cut to a preview (hooks reference). */
export const hookContextLimit = 10_000;

/** The Codex marketplace file: Codex reads a repo marketplace from here. */
export const codexMarketplacePath = '.agents/plugins/marketplace.json';

/** The Codex plugin `teamlib`: MCP server, skills, capture, session-start note, checkpoint. */
export const codexPluginPath = 'platforms/codex';

/** The hook-free variant of the Codex plugin for the public directory: a build output, never edited. */
export const codexDirectoryPath = 'platforms/codex-directory';

/** The Codex MCP config, rewritten by the session tests to reach the Teamlib stand-in. */
export const codexMcpConfigPath = 'platforms/codex/.mcp.json';

/** A built Codex skill. */
export const codexSkillPath = (name: string): string => `platforms/codex/skills/${name}/SKILL.md`;

/**
 * The one install line for Codex, as INSTALL.md gives it: the marketplace, the one plugin, and the sign-in right
 * after. The tests run all but the sign-in, with the marketplace source swapped for a copy of this repo.
 */
export const codexInstallLine =
  'codex plugin marketplace add Teamlib-AI/teamlib-mcp && codex plugin add teamlib@teamlib && codex mcp login teamlib';

/** The skills for any other app, with plain tool names; INSTALL.md links them. */
export const genericSkillsPath = 'platforms/generic/skills';
