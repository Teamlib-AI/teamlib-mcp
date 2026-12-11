import { hiddenToolsLeftOut } from './constants.ts';
import type { CanonicalTool, JsonSchema, ToolList } from './types.ts';

/** One argument's schema, as far as the list reads it. */
interface ArgumentSchema {
  type?: string | string[];
  description?: string;
  enum?: unknown[];
  items?: ArgumentSchema;
  properties?: Record<string, ArgumentSchema>;
  required?: string[];
}

/**
 * Writes the hidden tools the runners run as a Markdown list, straight from the server's own `tools/list` in the
 * mirror: each tool's name, its runner (`exec_read_tool` for a tool marked read only, else `exec_write_tool`, as the
 * server and MCP read a missing hint) and description, then its arguments with type, whether required, and the
 * server's words for each, nested arguments indented under their parent. The list fills the working-with-entries
 * skill, so an agent can run a tool without asking `find_tools` first, and a `pnpm tools:sync` that changes a tool
 * changes the skill on the next build. Leaves out `hiddenToolsLeftOut`, and the plugin's own tools (capture) unless
 * `pluginConnection`: a connection without the plugin's client header is not offered them.
 * Used by: skillValues (flow 2, step 1).
 * @see build/test/TESTING.md#flow-2-build-check
 */
export function hiddenToolsList(tools: CanonicalTool[], toolList: ToolList, pluginConnection: boolean): string {
  return tools
    .filter((tool) => tool.hidden === true && tool.description !== undefined && !hiddenToolsLeftOut.includes(tool.name))
    .filter((tool) => pluginConnection || tool.pluginOnly !== true)
    .map((tool) => {
      const lines = argumentLines(tool.inputSchema, '  ');
      const runner = tool.annotations?.readOnlyHint === true ? toolList.runRead : toolList.runWrite;
      const head = `- \`${tool.name}\` (through \`${runner}\`): ${tool.description}`;
      return lines.length === 0 ? `${head} No arguments.` : [head, ...lines].join('\n');
    })
    .join('\n');
}

/**
 * One line per argument of an object schema, each child schema's own arguments indented below it.
 * Used by: hiddenToolsList.
 */
function argumentLines(schema: JsonSchema | ArgumentSchema | undefined, indent: string): string[] {
  const properties = (schema?.properties ?? {}) as Record<string, ArgumentSchema>;
  const required = new Set((schema?.required ?? []) as string[]);
  return Object.entries(properties).flatMap(([name, argument]) => {
    const words = [argumentType(argument), ...(required.has(name) ? ['required'] : [])].join(', ');
    const line = `${indent}- \`${name}\` (${words})${argument.description === undefined ? '' : `: ${argument.description}`}`;
    const child = argument.items?.properties === undefined ? argument : argument.items;
    return [line, ...argumentLines(child, `${indent}  `)];
  });
}

/**
 * An argument's type in plain words: `string`, `array of string`, `string or null`, `one of a, b`.
 * Used by: argumentLines.
 */
function argumentType(argument: ArgumentSchema): string {
  if (argument.enum !== undefined) return `one of ${argument.enum.map(String).join(', ')}`;
  const type = Array.isArray(argument.type) ? argument.type.join(' or ') : (argument.type ?? 'any');
  return type === 'array' && argument.items !== undefined ? `array of ${argumentType(argument.items)}` : type;
}
