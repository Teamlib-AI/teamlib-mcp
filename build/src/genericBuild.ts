import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { captureContractRead } from './captureContractRead.ts';
import { genericFolder, genericSetupSourcePath, genericSkippedSkills, setupSkillSourcePath } from './constants.ts';
import { skillsBuild } from './skillsBuild.ts';
import { skillValues } from './skillValues.ts';
import { templateRender } from './templateRender.ts';
import type { PlatformBuild, TemplateValues } from './types.ts';

/** The global instructions block in the setup skill: a fenced Markdown block between the Teamlib markers. */
const globalBlockPattern = /```markdown\n<!-- teamlib:start -->[\s\S]*?<!-- teamlib:end -->\n```/;

/**
 * Builds the generic entry point for any agent without a Teamlib package: `SETUP.md`, one instruction file an agent
 * follows end to end (add the server, sign in, install the skills, capture hooks only where the tool has MCP-tool
 * hooks, the global block, a sign-in check that names the member), and the skills with plain tool names. The tool
 * names, capture contract and global block come from the same sources as every package's.
 * Used by: platformsBuild (flow 11).
 * @see build/test/TESTING.md#flow-11-generic-entry-point
 */
export async function genericBuild(repoRoot: string): Promise<PlatformBuild> {
  const contract = await captureContractRead(repoRoot);
  const setupFile = `${genericFolder}/SETUP.md`;
  const skillsPath = `${genericFolder}/skills`;
  const commands: TemplateValues = {
    'command.setup': `the Teamlib setup file (\`${setupFile}\` of Teamlib-AI/teamlib-mcp)`,
    'command.search': 'the `search` skill',
    'command.status': 'the `status` skill',
    'command.help': 'the `help` skill',
    'command.pause': `the pause step of the Teamlib setup file (\`${contract.tools.pause}\`)`,
    'command.resume': `\`${contract.tools.resume}\``,
  };
  const values: TemplateValues = {
    ...(await skillValues(repoRoot, 'codex')),
    ...commands,
    toolPrefix: '',
    'skill.librarian': 'librarian',
    'agent.tool': 'other',
    'switch.checkpoint': 'none',
    'connector.signIn': "the Teamlib server's sign-in in this agent's MCP settings",
    'connector.other': 'a Teamlib connector added to this agent another way',
    'note.otherTools':
      "If Teamlib's tools named here are missing, or answer that they are not signed in, use whichever Teamlib tools " +
      'are present instead, such as a Teamlib connector added another way, under their real names and with the inputs ' +
      'they list. If no Teamlib tools are present at all, tell the member in one line that Teamlib needs its one-time ' +
      "sign-in (the Teamlib server's sign-in in this agent's MCP settings), and do nothing else for Teamlib.",
    'capture.tool': contract.tool,
    'generic.skillsPath': skillsPath,
  };

  const setupSkill = await readFile(join(repoRoot, setupSkillSourcePath), 'utf8');
  const globalBlock = globalBlockPattern.exec(setupSkill)?.[0];
  if (globalBlock === undefined) throw new Error(`${setupSkillSourcePath}: the global instructions block is missing`);
  values['generic.globalBlock'] = templateRender(globalBlock, values, setupSkillSourcePath);

  const notice = `<!-- Generated from ${genericSetupSourcePath} by \`pnpm build\`. Edit that file, not this one. -->\n\n`;
  const setup = templateRender(await readFile(join(repoRoot, genericSetupSourcePath), 'utf8'), values, genericSetupSourcePath);
  const files = new Map<string, string>([[setupFile, notice + setup]]);
  for (const [path, content] of await skillsBuild(repoRoot, 'generic', values, { skip: genericSkippedSkills })) {
    files.set(`${skillsPath}/${path}`, content);
  }
  return { generatedRoots: [setupFile, skillsPath], files };
}
