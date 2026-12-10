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

## Lint

Oxlint with type-aware rules (`.oxlintrc.json` at the root): correctness rules plus the size limits from
`CLAUDE.md`. Not ESLint: typescript-eslint 8.74.0, the newest stable, supports TypeScript below 6.1 only, and this
repo is on TypeScript 7.
