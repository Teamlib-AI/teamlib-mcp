import { genericFolder, genericSkippedSkills } from './constants.ts';
import { skillsBuild } from './skillsBuild.ts';
import { skillValues } from './skillValues.ts';
import type { PlatformBuild, TemplateValues } from './types.ts';

/**
 * Builds the skills for any agent or chat app without a Teamlib package (the Claude app, ChatGPT, Cursor and the
 * rest), with plain tool names: INSTALL.md has the agent add the server and then these skills. There are no hooks
 * there, so nothing is captured: the `{{#capture}}` and `{{#plugin}}` parts (capture, checkpoints, slash commands) are left out, and so
 * is setup. The skills are also what the skills download zips (skillsZip).
 * Used by: platformsBuild (flow 11).
 * @see build/test/TESTING.md#flow-11-generic-skills
 */
export async function genericBuild(repoRoot: string): Promise<PlatformBuild> {
  const skillsPath = `${genericFolder}/skills`;
  const values: TemplateValues = {
    ...(await skillValues(repoRoot, 'codex', false)),
    // Not a plugin: no slash commands, and frontmatter a chat app uploads (TMLIB-146). Capture is off by the connection.
    plugin: 'no',
    'command.setup': 'the install guide (INSTALL.md of Teamlib-AI/teamlib-mcp)',
    'command.search': 'the `search` skill',
    'command.status': 'the `status` skill',
    'command.help': 'the `help` skill',
    'command.remove': "removing the Teamlib server from this app's MCP or connector settings",
    toolPrefix: '',
    'skill.librarian': 'librarian',
    'agent.tool': 'other',
    'switch.checkpoint': 'none',
    'connector.signIn': "the Teamlib server's sign-in in this app's MCP or connector settings",
    'connector.other': 'a Teamlib connector added to this app another way',
    'note.otherTools':
      "If Teamlib's tools named here are missing, or answer that they are not signed in, use whichever Teamlib tools " +
      'are present instead, such as a Teamlib connector added another way, under their real names and with the inputs ' +
      'they list. If no Teamlib tools are present at all, tell the member in one line that Teamlib needs its one-time ' +
      "sign-in (the Teamlib server's sign-in in this app's MCP or connector settings), and do nothing else for Teamlib.",
  };
  const files = new Map<string, string>();
  for (const [path, content] of await skillsBuild(repoRoot, 'generic', values, { skip: genericSkippedSkills })) {
    files.set(`${skillsPath}/${path}`, content);
  }
  return { generatedRoots: [skillsPath], files };
}
