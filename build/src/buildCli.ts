import { join } from 'node:path';

import { buildWrite } from './buildWrite.ts';

// `pnpm build`: rebuilds every built platform from shared/ and lists what it wrote. Commit the result.
const repoRoot = join(import.meta.dirname, '..', '..');
for (const path of await buildWrite(repoRoot)) console.log(path);
