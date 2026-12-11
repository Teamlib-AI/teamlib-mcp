/** A shell variable the hook scripts fill in at run time. */
const runtimeVariable = /\$(?:session|interval|count)\b/g;

/** A Codex command as a member types it, such as `$teamlib:status`: its `$` is escaped, so the shell prints it. */
const codexCommand = /\$(?=teamlib:)/g;

/**
 * Makes a rendered hook text safe inside a double-quoted shell string that is printed as a JSON string: line breaks
 * become `\n`, a Codex command's `$` is escaped, and a double quote, backslash, backtick or any other `$` than the
 * scripts' own variables fails the build, since each would change what the shell runs or break the JSON.
 * Used by: hooksBuild (flows 6, 7 and 10).
 * @see build/test/TESTING.md#phase-2-behaviour
 */
export function hookTextShellSafe(text: string, source: string): string {
  const unsafe = /["\\`]/.exec(text) ?? /\$/.exec(text.replace(runtimeVariable, '').replace(codexCommand, ''));
  if (unsafe !== null) throw new Error(`${source}: "${unsafe[0]}" cannot go into a hook script; reword it`);
  return text.replaceAll('\n', '\\n').replace(codexCommand, '\\$');
}
