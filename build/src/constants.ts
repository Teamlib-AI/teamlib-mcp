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
