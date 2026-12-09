import type { Host } from './types.ts';

/**
 * The MCP config of one host's teamlib plugin: the one remote server at a fixed URL with no headers, so the host
 * signs the member in with the server's OAuth. Claude reads `{ teamlib: { type, url } }`, Codex `{ mcpServers }`.
 * Used by: pluginBuild and codexDirectoryBuild.
 */
export function mcpConfig(host: Host, server: string, url: string): string {
  const config = host === 'claude' ? { [server]: { type: 'http', url } } : { mcpServers: { [server]: { url } } };
  return `${JSON.stringify(config, null, 2)}\n`;
}
