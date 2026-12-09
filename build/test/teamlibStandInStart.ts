import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { StandInCall } from './types.ts';

/** A running Teamlib stand-in: its MCP URL, the tool calls it got, and a stop. */
export interface TeamlibStandIn {
  url: string;
  calls: StandInCall[];
  stop: () => Promise<void>;
}

/**
 * Starts a local stand-in for the Teamlib MCP server on a free loopback port: MCP over streamable HTTP with plain
 * JSON answers and no sign-in. It lists the given tools, records each `tools/call` with its arguments, and answers
 * `{}` as the capture contract says. It stands in for the `teamlib` server of a copy of this repo, so the capture
 * hooks reach it by the name they use in production.
 * Used by: sessionPlay, for the capture spec.
 * @see build/test/TESTING.md#flow-5-capture
 */
export async function teamlibStandInStart(toolNames: string[]): Promise<TeamlibStandIn> {
  const calls: StandInCall[] = [];
  const server = createServer((request, response) => {
    const chunks: Buffer[] = [];
    request.on('data', (chunk: Buffer) => chunks.push(chunk));
    request.on('end', () => {
      if (request.method !== 'POST') {
        response.writeHead(405).end();
        return;
      }
      const message = JSON.parse(Buffer.concat(chunks).toString('utf8')) as { id?: number | string; method: string; params?: Record<string, unknown> };
      // A notification has no id and gets no answer.
      if (message.id === undefined) {
        response.writeHead(202).end();
        return;
      }
      const result = resultFor(message.method, message.params ?? {}, toolNames, calls);
      response.writeHead(200, { 'content-type': 'application/json' });
      response.end(JSON.stringify({ jsonrpc: '2.0', id: message.id, ...result }));
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}/mcp`,
    calls,
    stop: () => new Promise((resolve) => server.close(() => resolve())),
  };
}

/**
 * The JSON-RPC result (or error) for one request: initialize, tools/list, tools/call (recorded, answered `{}`), ping.
 * Used by: teamlibStandInStart.
 */
function resultFor(method: string, params: Record<string, unknown>, toolNames: string[], calls: StandInCall[]): Record<string, unknown> {
  if (method === 'initialize') {
    const protocolVersion = typeof params.protocolVersion === 'string' ? params.protocolVersion : '2025-06-18';
    return { result: { protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'teamlib-stand-in', version: '0.0.0' } } };
  }
  if (method === 'tools/list') {
    const tools = toolNames.map((name) => ({ name, description: `Stand-in for ${name}.`, inputSchema: { type: 'object' } }));
    return { result: { tools } };
  }
  if (method === 'tools/call') {
    calls.push({ tool: String(params.name), arguments: (params.arguments ?? {}) as Record<string, unknown> });
    return { result: { content: [{ type: 'text', text: '{}' }], isError: false } };
  }
  if (method === 'ping') return { result: {} };
  return { error: { code: -32601, message: `Method not found: ${method}` } };
}
