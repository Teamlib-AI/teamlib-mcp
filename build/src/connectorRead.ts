import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { connectorPath } from './constants.ts';
import type { Connector } from './types.ts';

/**
 * Reads the shared connector (server name, URL, display name, description, privacy line) that every platform's
 * MCP config and setup texts are built from.
 * Used by: the platform builds (flow 2, step 1).
 * @see build/test/TESTING.md#flow-2-build-check
 */
export async function connectorRead(repoRoot: string): Promise<Connector> {
  return JSON.parse(await readFile(join(repoRoot, connectorPath), 'utf8')) as Connector;
}
