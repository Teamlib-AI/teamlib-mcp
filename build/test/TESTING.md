# Flows and tests: phase 1, repo and Claude connector

The expected behaviour of phase 1 of the
[TMLIB-80 plan](https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md)
(section 7): the Claude marketplace and plugin with its connector and `setup` skill, the build from `shared/`, and
the checks CI runs on every PR and tag. Every test is `it.fails` until a solution PR builds what it asks for and
flips it to `it`. Process: Teamlib-AI/teamlib `docs/2026-11-26-engineering-process.md`.

Phase 2 (the `librarian` skill, the session, prompt and checkpoint hooks, the eval suite) gets its own expected
behaviour PR after this one is reviewed.

## Flow 1: install (Claude)

```text
  member                                  this repo
    |
 [1] /plugin marketplace add  ---------->  .claude-plugin/marketplace.json, name "teamlib",
    |    Teamlib-AI/teamlib-mcp            passes claude plugin validate --strict
    v
 [2] install teamlib@teamlib  ---------->  one entry "teamlib" -> ./platforms/claude
    |
    v
 [3] Claude loads the plugin  ---------->  platforms/claude passes validate --strict
    |
    v
 [4] first tool call  ------------------>  .mcp.json: server "teamlib", type http,
    |                                      https://api.teamlib.ai/mcp, no headers
    |                                      -> 401, OAuth sign-in by the server
    v
 [5] "how do I connect Teamlib?"  ------>  skill teamlib:setup

  variation A: a token, key or Authorization header lands in a file members install
               (marketplace, shared/, platforms/) -> secrets check names the file
```

| Step | Test file                     | Test name                                                   |
| ---- | ----------------------------- | ----------------------------------------------------------- |
| 1    | `marketplace.spec.ts`         | is named teamlib                                            |
| 1    | `marketplace.spec.ts`         | passes claude plugin validate --strict                      |
| 2    | `marketplace.spec.ts`         | lists one plugin, teamlib, from platforms/claude            |
| 3    | `claudePlugin.spec.ts`        | passes claude plugin validate --strict                      |
| 4    | `claudePlugin.spec.ts`        | connects to https://api.teamlib.ai/mcp over http, with no headers |
| 5    | `claudePlugin.spec.ts`        | ships the setup skill                                       |
| A    | `secretsFind.spec.ts`         | finds no secret in the repo                                 |
| A    | `secretsFind.spec.ts`         | finds an Authorization header in the MCP config             |

## Flow 2: build check

```text
  PR changes shared/ or platforms/<p>
       |
       v
  [1] build every built platform from shared/   (today: claude only)
       |
       v
  [2] compare with the committed platform files
       |
       v
  [3] equal? --yes--> pass
       |no
       v
  [F] fail, naming each file that differs

  variation A: a generated file (platforms/claude/skills/setup/SKILL.md) edited by hand
```

| Step | Test file             | Test name                                          |
| ---- | --------------------- | -------------------------------------------------- |
| 2, 3 | `buildCheck.spec.ts`  | finds the committed platform files equal to the build |
| A    | `buildCheck.spec.ts`  | reports a hand-edited generated file               |

## Flow 3: tool names

```text
  Teamlib-AI/teamlib main
    API surface plan, canonical tool names         MCP server (packages/mcp), tools/list
       |  name, phase                                 |  title, description, input and output schemas
       +---------------------+------------------------+
                             |  sync step (by hand; never edited in place)
                             v
  [1] shared/ tool mirror: every canonical tool with its name and phase; each live tool also with the
       |  server's description and schemas, its when-to-call sentence the one the description starts with
       v
  [2] every tool named in shared/ and platforms/ texts
       |
       v
  [3] in the mirror, and its phase reached by the plugin (today: Next, the seven live tools)? --yes--> pass
       |no
       v
  [F] fail: file, tool, "unknown" or "phase-not-reached"

  variation A: an old name, `memory_item_write`                   -> unknown
  variation B: a canonical tool of phase Later, `write_entries`   -> phase-not-reached
  variation C: the server lists a tool the plan does not name     -> the sync stops, the mirror stays as it was
```

| Step | Test file            | Test name                                                        |
| ---- | -------------------- | ---------------------------------------------------------------- |
| 1    | `toolNames.spec.ts`  | mirrors the seven live tools by their canonical names            |
| 1    | `toolNames.spec.ts`  | takes each live tool's description and input schema from the server |
| 2, 3 | `toolNames.spec.ts`  | finds only canonical tools in the committed texts                |
| A    | `toolNames.spec.ts`  | refuses an old tool name                                         |
| B    | `toolNames.spec.ts`  | refuses a tool from a later phase                                |
| C    | `toolNames.spec.ts`  | refuses a served tool that is not canonical                      |

## Flow 4: version and release

```text
  [1] Claude's version lives in platforms/claude/.claude-plugin/plugin.json only
       |                          (the marketplace entry carries none)
       v
  [2] PR changes Claude's built files --> version bumped? --no--> [F] refuse
       |yes
       v
      Vitali reviews and merges (agents never merge)
       |
       v
  [3] tag claude-vX.Y.Z on the merge commit --> platform claude, its manifest
       |
       v
  [4] tag version == manifest version? --no--> [F] refuse, no release
       |yes
       v
      GitHub release "claude X.Y.Z"; installs see it on their next refresh

  variation A: a tag for a platform that is not built (codex-v1.0.0) releases nothing
```

| Step | Test file             | Test name                                                 |
| ---- | --------------------- | --------------------------------------------------------- |
| 1    | `version.spec.ts`     | lives only in the Claude plugin manifest                  |
| 2    | `version.spec.ts`     | refuses changed built files without a version bump        |
| 3    | `releaseTag.spec.ts`  | maps claude-v1.2.0 to the Claude manifest                 |
| 4    | `releaseTag.spec.ts`  | refuses a tag that does not match the manifest version    |
| A    | `releaseTag.spec.ts`  | refuses a tag for a platform that is not built            |

## Status

Every test is `it` now. The solution PRs flipped them in this order:

| PR | Branch | Tests flipped |
| -- | ------ | ------------- |
| 3 | `tmlib-80/3-build` | build check (2); Claude plugin: validate, MCP config, setup skill (3) |
| 4 | `tmlib-80/4-marketplace` | marketplace (3) |
| 5 | `tmlib-80/5-tool-names` | tool names (6) |
| 6 | `tmlib-80/6-secrets` | secrets check (2) |
| 7 | `tmlib-80/7-versions` | version (2), release tag (3) |

The Claude plugin validate test passes from PR 3 on, before the manifest exists: Claude Code loads a folder with a
`skills/` tree and no `.claude-plugin/plugin.json` as a plugin, and `validate --strict` accepts it.

## Not covered here, on purpose

- The sync step's reading of Teamlib-AI/teamlib (clone, install, `tools/list`): it reads another repo; its output
  is covered by flow 3, step 1, and its join of plan and server by variation C.
- The GitHub workflows that run these checks on PRs and tags: they arrive with the solution, as cheap jobs.
- Install in Cowork and claude.ai chat, and auto-update: phase 3, tested by hand.
- Placeholder platform folders (Codex, Cursor, ChatGPT, Gemini): a README each, nothing to test.

## Open questions

1. **What counts as naming a tool** in a text, for flow 3: proposed, any code span in snake_case and anything after
   the `mcp__plugin_teamlib_teamlib__` prefix. A snake_case word that is not a tool would then need rewording.
   Built as proposed (PR 5), plus: fenced code blocks don't count, and build placeholders are removed first, so
   `{{toolPrefix}}read_entry` counts as `read_entry`. Open until Vitali confirms.
2. **Which phase the plugin targets** is stored with the mirror or in the build; Next since teamlib main serves
   the Next tools (`search_catalog`, `archive_entry`, `create_library`) next to the MVP four. Built in the build
   (`pluginTargetPhase`, PR 5), because the mirror is the API's list and the target is the plugin's decision. Open
   until Vitali confirms.
