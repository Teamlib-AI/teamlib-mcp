/**
 * Loads a build step module from `build/src/` by file name, typed by its entry in `types.ts`.
 * The steps arrive in the solution PRs, so the path is held in a variable: TypeScript checks each test against the
 * step's contract now, and at run time the import fails ("Failed to load url ../src/<name>.ts") until the step
 * exists. That missing step is the reason the `it.fails` tests of PR 2 are expected to fail.
 * Used by: the specs that exercise a build step.
 * @see build/test/TESTING.md
 */
export async function stepLoad<Module>(fileName: string): Promise<Module> {
  const specifier = `../src/${fileName}.ts`;
  return (await import(specifier)) as Module;
}
