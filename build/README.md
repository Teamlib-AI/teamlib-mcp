# Build and checks

Turns `shared/` into each platform's files (committed in `platforms/<platform>/`) and holds the checks CI runs on
every PR: the build check (committed files match the build), the tool-name check, the version checks, the release
tag check and the secrets check. The expected behaviour is in `test/*.spec.ts`, with the flows in
[test/TESTING.md](test/TESTING.md).

## The build

`pnpm build` (from the repo root) rebuilds every built platform from `shared/` and lists the files it wrote. Commit
them with the change to `shared/`.

- One `teamlib` plugin is built for Claude and one for Codex, plus the hook-free Codex directory variant and the
  generic skills. The build owns each plugin's `.mcp.json`, `skills/` and `hooks/`; everything else in those folders
  (manifest, README, CHANGELOG) is written by hand.
- `shared/capture.json` is the capture contract with the server: the capture tool, its input per platform and the
  status, session and turn tools. The plugin's two capture hooks are written from it, next to its shell hooks.
  `shared/hooks/texts.json` holds the hook texts, written once.
- The `working-with-entries` skill's tool list is written from `shared/tools.json`: every hidden tool the server
  serves, with its description and arguments, so a `pnpm tools:sync` reaches the skill on the next build.
- `shared/connector.json` gives the MCP server's name and URL and the connector wording.
- `shared/skills/<skill>/SKILL.md` is platform-neutral. `{{name}}` placeholders take the platform's values (such
  as `{{connector.url}}` or `{{toolPrefix}}`), and a fragment next to it, `<name>.<platform>.md`, fills
  `{{fragment.<name>}}`, so platform-only wording stays in `shared/` too. A placeholder without a value fails the
  build.
- Sections: `{{#name}}...{{/name}}` keeps its text where the value is `yes`, `{{^name}}...{{/name}}` where it is
  `no`. `capture` is yes only for the Claude and Codex plugins, the packages served the capture tools (plugin client
  header): the Codex directory package and the generic skills leave out capture, checkpoints, hooks and the capture
  tools. `plugin` is no only for the generic skills: no slash-command frontmatter, descriptions under the Claude
  app's 200 characters.
- The skills download: on every change to main's generic skills, `.github/workflows/skills.yml` runs
  `skillsZipCli.ts` (one zip per skill, its folder inside, plus the bundle `teamlib-skills.zip`) and uploads them
  to the release `skills`, never marked latest, so `releases/download/skills/teamlib-skills.zip` serves main.
- The build check (`buildCheck`) builds in memory and names each generated file that differs from the committed one,
  including files left over in a generated folder.

## Tool names

Texts in `shared/` and `platforms/` may name only tools the server serves, canonical tools that ship in the phase
the plugin targets (Next today), and the tools of the capture contract in `shared/capture.json`, which the server
does not serve yet (TMLIB-122): the contract is the one place that names them.

- `pnpm tools:sync` refreshes `shared/tools.json` from Teamlib-AI/teamlib main: each tool's name and phase from the
  API surface plan's "Canonical tool names" table, and each live tool's title, description, schemas and annotations
  exactly as the public MCP server lists them in `tools/list`. The when-to-call sentence of a live tool is the first
  sentence of its served description. With no argument it clones main with `gh` (your own sign-in; the repo is
  private) into a temporary folder and installs the server's dependencies with `pnpm install --frozen-lockfile
  --ignore-scripts`; or pass a checkout of main that has `pnpm install` done. No database, network call to the API or
  sign-in: the server is created from its module and listed in memory. The mirror records the commit it read. A tool the server serves but the plan does not name is mirrored with the phase `served`, after the plan's
  tools: the server is what the agent sees, the plan only says what is still to come (TMLIB-117: main serves nine
  tools the plan's table does not list). Never edit the mirror by hand.
- The target phase is a build constant (`pluginTargetPhase`), not part of the mirror: the mirror is the API's list,
  the target is this plugin's decision. Raise it in the release that starts using the next phase's tools.
- The check counts as naming a tool: an inline code span in snake_case, and anything after
  `mcp__plugin_teamlib_teamlib__`. Fenced code blocks don't count. A snake_case word that is not a tool needs
  rewording or a fenced block.

## Versions and release

- Each platform's version lives only in its manifest (Claude: `platforms/claude/.claude-plugin/plugin.json`); the
  marketplace entry carries none (`versionSources`).
- On a ready PR, CI runs `versionBumpCli.ts` against the PR's base: built files of a platform changed without a new
  version fail (`versionBumpCheck`). A platform's first version, with no manifest at the base, needs no bump.
- A release is a tag `<platform>-vX.Y.Z` on the merge commit, pushed by Vitali. `.github/workflows/release.yml`
  runs `releaseCli.ts`: the tag must name a built platform (`releaseTagRead`) and match the manifest version
  (`releaseTagCheck`), the build must match, and the CHANGELOG needs a `## X.Y.Z` entry, which becomes the notes of
  the GitHub release "claude X.Y.Z".

## CI

`.github/workflows/pr.yml` runs `pnpm check` and the version-bump check on PRs that are ready for review, never on
drafts. Both workflows run on GitHub-hosted `ubuntu-latest`, one job each with a 10-minute cap: the Mac Pro runners
(label `teamlib-ci`) are registered for Teamlib-AI/teamlib only.

## Lint

Oxlint with type-aware rules (`.oxlintrc.json` at the root): correctness rules plus the size limits from
`CLAUDE.md`. Not ESLint: typescript-eslint 8.74.0, the newest stable, supports TypeScript below 6.1 only, and this
repo is on TypeScript 7.
