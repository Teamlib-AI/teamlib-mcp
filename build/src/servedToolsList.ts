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
  apiServerCreate: (context: { pool: undefined; userId: string }) => { connect(transport: unknown): Promise<void> };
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
  const { Client, InMemoryTransport, apiServerCreate } = await serverModulesLoad(checkoutRoot);
  // A static factory of the SDK's class; it uses no `this`.
  const [serverSide, clientSide] = InMemoryTransport.createLinkedPair();
  await apiServerCreate({ pool: undefined, userId: '' }).connect(serverSide);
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
