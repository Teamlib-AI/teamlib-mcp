# Teamlib MCP: agent instructions

Keep this file small: only rules every task needs. Detail goes in a README next to the code, linked from here.
The process is Teamlib's own: Teamlib-AI/teamlib `CLAUDE.md`, `docs/2026-11-26-engineering-process.md` and
`docs/2026-11-26-testing-template.md`. The design is the plan in Teamlib-AI/teamlib PR 44.

## Project

- One repo holds Teamlib's package for every agent platform, built from the same shared texts:
  - `shared/` the sources, edited by hand (skills, connector, capture contract, hook texts, tool-list mirror)
  - `platforms/<platform>/` what each platform reads; `claude`, `codex`, `codex-directory` and `generic` are built,
    the others hold a README
  - `.claude-plugin/marketplace.json` and `.agents/plugins/marketplace.json`, the Claude and Codex marketplaces
    `teamlib`: one plugin each, `teamlib`
  - `build/` the build from `shared/` and the repo checks (`build/test/TESTING.md`)
- Marketplace, plugin and MCP server are all named `teamlib`. One plugin holds the connector, the skills and the
  hooks, capture included: capture is on from the install, with no pause (TMLIB-146). The capture contract with the
  server (`shared/capture.json`) is the only place that names the capture, status and turn tools.
- Generated platform files are committed; never edit them by hand, change `shared/` and rebuild.
- Each platform has one version, in its own manifest only (Claude: `platforms/claude/.claude-plugin/plugin.json`).
  Release tags are `<platform>-vX.Y.Z`, such as `claude-v1.2.0` or `codex-v0.2.0`; the repo itself has no
  version.
- Product words: organization, member, library, entry, catalog, librarian, reading list, archive. Entries are
  archived, never deleted.
- MCP tool names are the ones the server serves (mirrored in `shared/tools.json`), canonical ones from the API surface
  plan (Teamlib-AI/teamlib PR 43), or those of the capture contract; verb-first, such as `list_libraries`,
  `write_entry`, `save_turn`. `search` (was `search_catalog`) and `save_turn` (was `record_turn`) follow server PRs
  268 and 273. Never the old `knowledge_base_*` or `memory_item_*` names.
- pnpm workspace on Node 26 or later. Versions: see "Always use the latest version of tools and packages".
- Work items are `TMLIB-nnn`; name them in the branch and the PR, not in code comments.

## Safety

- This repo is **public** (since 2026-12-11). Everything in it, PRs and commit messages included, is readable by
  anyone. Never publish it to a marketplace or directory, or add it to anyone's settings; Vitali decides when.
- No secrets anywhere: no tokens, no `Authorization` headers, no keys. Sign-in is the MCP server's OAuth.
- Free plans and services only. `claude plugin eval` and anything else that makes model calls costs money: write
  eval cases, but run them only with Vitali's OK. `claude plugin validate --strict` is free.
- PRs are drafts, stacked when they build on each other. Never merge one. Never use `--no-verify`.

## How we build

1. PR 1, plan (here: Teamlib-AI/teamlib PR 44 for phase 0).
2. PR 2, expected behavior: tests with TSDoc `@see` the doc, as `it.fails` so CI stays green.
3. Stop: Vitali reviews PRs 1 and 2. No solution code before his OK.
4. PRs 3 to n, solution: each flips its tests from `it.fails` to `it`; the last is all green.
Never change a test to fit the code: stop, fix the doc or ask.

## Code style

- Noun-first names for functions and exports (`toolNamesCheck`, not `checkToolNames`); MCP tool names are the one
  exception. camelCase for values, PascalCase for types. No enums.
- One export per file, named after it; `index.ts` only re-exports; `types.ts` and `constants.ts` may hold several.
- Functions about 50 lines (hard limit 75), files about 300 (hard limit 500). Tests are exempt.

## Testing and comments

- Test business-critical flows and each step, not variations for their own sake. Behaviour, not implementation.
- Tests live in `build/test/*.spec.ts` (Vitest): one input case per test, real values, one `expect` each, as little
  mocking as possible. `build/test/TESTING.md` holds the ASCII flows and which test covers which step.
- Every function and test gets a short TSDoc: expected behaviour, flow and step, `@see` the doc. Inline comments say
  why, not what.

## Always use the latest version of tools and packages

- Before you install, pin or upgrade any CLI tool, package, base image, runtime, GitHub Action or dev dependency
  (including the Claude Code CLI), look up its newest stable release at the source (the package registry, official
  releases or the image registry) and use that.
- Never pick the oldest version that works. Never copy a version from existing config, from the sibling teamlib repo
  or from memory without checking it first.
- If there is a real reason not to use the newest version, such as a known breaking bug or an incompatible peer, write
  the reason and the version you chose in the PR, next to the pin.
- When you see an existing pin that is out of date, point it out in the PR or thread.
- Why: Vitali set this on 2026-11-19, after the CI runners were pinned to an outdated Claude Code CLI.

## Checks

- `pnpm lint`, `pnpm typecheck` and `pnpm test` must pass (`pnpm check` runs all three). The tests run the pinned
  Claude Code CLI's `claude plugin validate --strict` with a throwaway config folder; it makes no model calls.
- After any change to `shared/`, run `pnpm build` and commit the platform files it writes; the build check fails
  otherwise. Details: `build/README.md`.
