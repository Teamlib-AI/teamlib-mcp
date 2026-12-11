import type { Host } from './types.ts';

/**
 * The MCP config of one host's teamlib package: the one remote server at a fixed URL, so the host signs the member in
 * with the server's OAuth. `headers` are plain, non-secret headers, such as the one that names the plugin as the
 * client; a package without capture hooks gets none. Claude reads `{ teamlib: { type, url, headers } }`, Codex
 * `{ mcpServers: { teamlib: { url, http_headers } } }`.
 * Used by: pluginBuild and codexDirectoryBuild.
 */
export function mcpConfig(host: Host, server: string, url: string, headers: Record<string, string> = {}): string {
  const hasHeaders = Object.keys(headers).length > 0;
  const config =
    host === 'claude'
      ? { [server]: { type: 'http', url, ...(hasHeaders ? { headers } : {}) } }
      : { mcpServers: { [server]: { url, ...(hasHeaders ? { http_headers: headers } : {}) } } };
  return `${JSON.stringify(config, null, 2)}\n`;
}
