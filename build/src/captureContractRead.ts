import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { captureContractPath } from './constants.ts';
import type { CaptureContract } from './types.ts';

/**
 * Reads the capture contract with the server from shared/capture.json: the one place that names the capture tool,
 * its arguments per platform and the status, session and turn tools.
 * Used by: the tool-name check (flow 3, variation D) and the capture plugin's build (flow 5).
 * @see build/test/TESTING.md#phase-2-behaviour
 */
export async function captureContractRead(repoRoot: string): Promise<CaptureContract> {
  return JSON.parse(await readFile(join(repoRoot, captureContractPath), 'utf8')) as CaptureContract;
}
