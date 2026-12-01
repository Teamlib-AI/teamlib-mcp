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
