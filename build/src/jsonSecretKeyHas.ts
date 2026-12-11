import { secretJsonKeys } from './constants.ts';

/**
 * Whether a parsed JSON value holds, at any depth, a key that carries credentials, such as an `Authorization`
 * header in an MCP server entry or an `apiKey` field.
 * Used by: secretsFind (flow 1, variation A).
 * @see build/test/TESTING.md#flow-1-install-claude
 */
export function jsonSecretKeyHas(value: unknown): boolean {
  if (Array.isArray(value)) return value.some((item) => jsonSecretKeyHas(item));
  if (value === null || typeof value !== 'object') return false;
  return Object.entries(value).some(([key, inner]) => secretJsonKeys.test(key) || jsonSecretKeyHas(inner));
}
