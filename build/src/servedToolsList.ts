import { access } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { toolListSource } from './constants.ts';
import type { ServedTool, ServedToolList } from './types.ts';

/** The parts of the MCP SDK's client that the listing uses. */
interface McpClient {
  connect(transport: unknown): Promise<void>;
  listTools(params?: { cursor: string }): Promise<{ tools: ServedTool[]; nextCursor?: string }>;
  getInstructions(): string | undefined;
  close(): Promise<void>;
}

/** The SDK modules and the server factory, as loaded from the checkout. */
interface ServerModules {
  Client: new (info: { name: string; version: string }) => McpClient;
  InMemoryTransport: { createLinkedPair: () => [unknown, unknown] };
  apiServerCreate: (context: { pool: undefined; userId: string }, client: 'plugin') => ListableServer;
}

// The SDK is loaded from the checkout's own dependencies, so the client speaks the server's SDK version.
async function serverModulesLoad(checkoutRoot: string): Promise<ServerModules> {
  const mcpPackage = join(checkoutRoot, toolListSource.mcpPackagePath);
  const require = createRequire(join(mcpPackage, 'package.json'));
  const load = async (specifier: string): Promise<Record<string, unknown>> =>
    (await import(pathToFileURL(require.resolve(specifier)).href)) as Record<string, unknown>;
  const [client, inMemory, server] = await Promise.all([
    load('@modelcontextprotocol/sdk/client/index.js'),
    load('@modelcontextprotocol/sdk/inMemory.js'),
    import(pathToFileURL(join(checkoutRoot, toolListSource.serverModulePath)).href) as Promise<Record<string, unknown>>,
  ]);
  return { ...client, ...inMemory, ...server } as unknown as ServerModules;
}

/**
 * Lists the tools Teamlib-AI/teamlib's public MCP server serves, from a checkout with its dependencies installed:
 * creates the server from its module, connects the SDK's client in memory and returns the server's instructions and
 * every tool of `tools/list`, each exactly as served. No database, network or sign-in: listing tools touches none.
 * Used by: the sync step (flow 3, the arrow into step 1).
 * @see build/test/TESTING.md#flow-3-tool-names
 * @see https://github.com/Teamlib-AI/teamlib/blob/main/docs/api/2026-11-28-mcp-tools.md
 */
export async function servedToolsList(checkoutRoot: string): Promise<ServedToolList> {
  const modules = await serverModulesLoad(checkoutRoot);
  // The plugin's own view: the server shows save_turn and the capture tools only to the plugin client (an older
  // server ignores the argument).
  const listed = await toolsListRead(modules, modules.apiServerCreate({ pool: undefined, userId: '' }, 'plugin'));
  const all = await allToolsServerCreate(checkoutRoot);
  if (all === null) return listed;
  // Teamlib hides most tools from tools/list (tool discovery); they still run by name through run_tool. The same
  // definitions, none hidden, listed by the server's own factory, give each its served fields; marked hidden here.
  const listedNames = new Set(listed.tools.map((tool) => tool.name));
  const hidden = (await toolsListRead(modules, all)).tools
    .filter((tool) => !listedNames.has(tool.name))
    .map((tool): ServedTool => ({ ...tool, hidden: true }));
  const directory = await directoryToolNamesRead(checkoutRoot);
  const tools = [...listed.tools, ...hidden].map((tool): ServedTool =>
    directory === null || directory.has(tool.name) ? tool : { ...tool, pluginOnly: true },
  );
  return { instructions: listed.instructions, tools };
}

/**
 * The names of the tools a connection without the plugin's client header gets, or null for a checkout that serves
 * every connection the same tools.
 */
async function directoryToolNamesRead(checkoutRoot: string): Promise<Set<string> | null> {
  const path = join(checkoutRoot, toolListSource.directoryToolsModulePath);
  if (!(await access(path).then(() => true, () => false))) return null;
  const module = (await import(pathToFileURL(path).href)) as { apiToolsDirectory: readonly { name: string }[] };
  return new Set(module.apiToolsDirectory.map((tool) => tool.name));
}

/** A server, as the listing connects to it. */
interface ListableServer {
  connect(transport: unknown): Promise<void>;
}

/**
 * Creates a server over every tool definition of the checkout with none hidden, the way its own server is created,
 * or null for a checkout without those modules (one from before tool discovery hid any tool).
 */
async function allToolsServerCreate(checkoutRoot: string): Promise<ListableServer | null> {
  const { toolsModulePath, toolServerModulePath } = toolListSource;
  const paths = [toolsModulePath, toolServerModulePath].map((path) => join(checkoutRoot, path));
  const present = await Promise.all(paths.map(async (path) => access(path).then(() => true, () => false)));
  if (present.includes(false)) return null;
  const [toolsModule, serverModule] = (await Promise.all(paths.map(async (path) => import(pathToFileURL(path).href)))) as [
    { apiTools: readonly Record<string, unknown>[] },
    { toolServerCreate: (instructions: string, definitions: unknown[], context: unknown, options: unknown) => ListableServer },
  ];
  const definitions = toolsModule.apiTools.map(({ hidden: _hidden, ...definition }) => definition);
  return serverModule.toolServerCreate('', definitions, { pool: undefined, userId: '' }, { list: 'lean' });
}

/** Connects the SDK's client to `server` in memory and reads its instructions and every tool of `tools/list`. */
async function toolsListRead(modules: ServerModules, server: ListableServer): Promise<ServedToolList> {
  const { Client, InMemoryTransport } = modules;
  // A static factory of the SDK's class; it uses no `this`.
  const [serverSide, clientSide] = InMemoryTransport.createLinkedPair();
  await server.connect(serverSide);
  const client = new Client({ name: 'teamlib-mcp-tools-sync', version: '0.0.0' });
  await client.connect(clientSide);
  try {
    const tools: ServedTool[] = [];
    let cursor: string | undefined;
    do {
      const page = await client.listTools(cursor === undefined ? undefined : { cursor });
      tools.push(...page.tools);
      cursor = page.nextCursor;
    } while (cursor !== undefined);
    return { instructions: client.getInstructions() ?? '', tools };
  } finally {
    await client.close();
  }
}
