# Build and checks

Turns `shared/` into each platform's files (committed in `platforms/<platform>/`) and holds the checks CI runs on
every PR: the build check (committed files match the build), the tool-name check, the version checks, the release
tag check and the secrets check. The expected behaviour is in `test/*.spec.ts`, with the flows in
[test/TESTING.md](test/TESTING.md).

## The build

`pnpm build` (from the repo root) rebuilds every built platform from `shared/` and lists the files it wrote. Commit
them with the change to `shared/`.

- Only Claude is built. The build owns `platforms/claude/.mcp.json` and `platforms/claude/skills/`; everything else
  in `platforms/claude/` (manifest, README, CHANGELOG) is written by hand.
- `shared/connector.json` gives the MCP server's name and URL and the connector wording.
- `shared/skills/<skill>/SKILL.md` is platform-neutral. `{{name}}` placeholders take the platform's values (such
  as `{{connector.url}}` or `{{toolPrefix}}`), and a fragment next to it, `<name>.<platform>.md`, fills
  `{{fragment.<name>}}`, so platform-only wording stays in `shared/` too. A placeholder without a value fails the
  build.
- The build check (`buildCheck`) builds in memory and names each generated file that differs from the committed one,
  including files left over in a generated folder.

## Tool names

Texts in `shared/` and `platforms/` may name only canonical tools that ship in the phase the plugin targets (Next
today: the seven tools teamlib main serves, `list_libraries`, `list_entries`, `read_entry`, `write_entry`,
`search_catalog`, `archive_entry` and `create_library`).

- `pnpm tools:sync` refreshes `shared/tools.json` from Teamlib-AI/teamlib main: each tool's name and phase from the
  API surface plan's "Canonical tool names" table, and each live tool's title, description, schemas and annotations
  exactly as the public MCP server lists them in `tools/list`. The when-to-call sentence of a live tool is the first
  sentence of its served description. With no argument it clones main with `gh` (your own sign-in; the repo is
  private) into a temporary folder and installs the server's dependencies with `pnpm install --frozen-lockfile
  --ignore-scripts`; or pass a checkout of main that has `pnpm install` done. No database, network call to the API or
  sign-in: the server is created from its module and listed in memory. The mirror records the commit it read. A tool
  the server serves but the plan does not name stops the sync. Never edit the mirror by hand.
- The target phase is a build constant (`pluginTargetPhase`), not part of the mirror: the mirror is the API's list,
  the target is this plugin's decision. Raise it in the release that starts using the next phase's tools.
- The check counts as naming a tool: an inline code span in snake_case, and anything after
  `mcp__plugin_teamlib_teamlib__`. Fenced code blocks don't count. A snake_case word that is not a tool needs
  rewording or a fenced block.

## Lint

Oxlint with type-aware rules (`.oxlintrc.json` at the root): correctness rules plus the size limits from
`CLAUDE.md`. Not ESLint: typescript-eslint 8.74.0, the newest stable, supports TypeScript below 6.1 only, and this
repo is on TypeScript 7.
