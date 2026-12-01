# Flows and tests: phase 1 (repo and Claude connector) and phase 2 (behaviour)

The expected behaviour of phase 1 of the
[TMLIB-80 plan](https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md)
(section 7): the Claude marketplace and plugin with its connector and `setup` skill, the build from `shared/`, and
the checks CI runs on every PR and tag. Every test is `it.fails` until a solution PR builds what it asks for and
flips it to `it`. Process: Teamlib-AI/teamlib `docs/2026-11-26-engineering-process.md`.

Phase 2 (the `librarian` skill, the session, prompt and checkpoint hooks, the eval suite) is below, from
[Phase 2 behaviour](#phase-2-behaviour) on: flows 5 to 8, all `it.fails` until its solution PRs.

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

## Phase 2 behaviour

The expected behaviour of phase 2 of the plan
([section 6](https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md#6-fixing-tmlib-72-making-the-agent-actually-use-teamlib),
TMLIB-72): the Claude plugin makes the agent use Teamlib. It names the tools in every session, it nudges when a
member states a rule, it can ask for a checkpoint, and the `librarian` skill fires on natural phrasing. Every test
here is `it.fails` until a phase 2 solution PR builds what it asks for.

- **Hook tests:** they run the plugin's real `hooks/hooks.json` through `hookRun.ts`, the way Claude Code runs it,
  without Claude: the event's JSON on stdin and the plugin's variables in the environment. Only command hooks run;
  a prompt or agent hook would call a model.
- **How the hooks are written** (shell or another runtime, where the texts live) is left to the solution; the tests
  read only what the hooks give Claude.
- **Whether the agent then acts** on the skill and the hooks is measured by the eval cases in
  `platforms/claude/evals/` ([README](../../platforms/claude/evals/README.md)). **Not run, costs model calls; needs
  Vitali's OK.**

Facts from the hooks reference this relies on (read 2026-11-28):

- SessionStart matchers include `startup`, `resume`, `clear` and `compact`; SubagentStart matches the agent type.
- Context goes in `hookSpecificOutput.additionalContext`. Plain stdout counts only on SessionStart and
  UserPromptSubmit. Each string is capped at 10,000 characters.
- Stop continues the turn with `decision: "block"` and a `reason`, or with `additionalContext`. `stop_hook_active`
  is true on a turn a stop hook continued, and Claude Code caps eight continuations in a row.
- The reference advises factual wording: text framed as commands can trip Claude's prompt-injection defences.

## Flow 5: session context

```text
  Claude Code / Cowork                          plugin
    |
 [1] session starts (startup) ------------>  SessionStart hook --> context
    |                                        "Teamlib is connected ... the team's librarian ...
    |                                         tools mcp__plugin_teamlib_teamlib__list_libraries, ...
    |                                         rules in teamlib:librarian"
 [2] resume / clear / compact ------------>  same hook, same context (compaction dropped it)
    |
 [3] a subagent starts -------------------->  SubagentStart hook --> same context for the subagent
    |
 [4] the agent needs a Teamlib tool ------->  finds it by the full name the context gave
                                              (deferred tools load by name)
  variation A: the context reads as orders ("Always ...", "You MUST ...")
               -> injection defences may flag it; the context must state facts
```

| Step | Test file              | Test name                                   |
| ---- | ---------------------- | ------------------------------------------- |
| 1    | `sessionHook.spec.ts`  | points a new session at the librarian skill |
| 2    | `sessionHook.spec.ts`  | gives the context again after compaction    |
| 3    | `sessionHook.spec.ts`  | gives a subagent the same context           |
| 4    | `sessionHook.spec.ts`  | names every live tool by its full Claude name |
| 4    | `sessionHook.spec.ts`  | stays under the 10,000-character context cap |
| A    | `sessionHook.spec.ts`  | states facts and gives no orders            |

## Flow 6: prompt nudge

```text
  member's prompt
       |
       v
  [1] UserPromptSubmit hook: local text match, no network
       |  "remember", "from now on", "we decided", a stated rule or preference?
       |yes                                       |no
       v                                          v
  [2] one factual sentence of context:           nothing added (variation A, restraint)
      the message states something that
      `write_entry` can keep
```

| Step   | Test file             | Test name                          |
| ------ | --------------------- | ---------------------------------- |
| 1, 2   | `promptHook.spec.ts`  | nudges on "remember"               |
| 1, 2   | `promptHook.spec.ts`  | nudges on "from now on"            |
| 1, 2   | `promptHook.spec.ts`  | nudges on a stated rule            |
| A      | `promptHook.spec.ts`  | stays quiet on an everyday request |
| 2      | `promptHook.spec.ts`  | states a fact and gives no order   |

## Flow 7: checkpoint

```text
  [1] plugin option "checkpoint" (boolean, default false) --off--> Stop: the turn ends
       |on
       v
  [2] Stop, exchange N of interval "checkpoint_interval" --> ask once: file what was decided since
       |                                                     the last checkpoint with `write_entry`
       |                                                     (a hook has no token: it can only ask)
       v
  [3] the continued turn stops again (stop_hook_active: true) --> no ask: the turn ends, never a loop

  variation A: exchange 1 of an interval of 2 --> no ask yet
```

| Step | Test file                 | Test name                                    |
| ---- | ------------------------- | -------------------------------------------- |
| 1    | `checkpointHook.spec.ts`  | is off by default                            |
| 1    | `checkpointHook.spec.ts`  | lets the turn end while it is off            |
| 2    | `checkpointHook.spec.ts`  | asks to file decisions when the interval is reached |
| 3    | `checkpointHook.spec.ts`  | asks only once, never in a loop              |
| A    | `checkpointHook.spec.ts`  | stays quiet before the interval is reached   |

## Flow 8: librarian skill

```text
  member: "remember ...", "from now on ...", "always/never ...", "we decided ...",
          a rule, a preference, "what was decided about ...?"
       |
       v
  [1] skill description names these moments --> Claude loads teamlib:librarian
       |
       v
  [2] protocol, with each tool's when-to-call sentence in the server's own words (shared/tools.json):
       |   list_libraries (find the library; ownOrgId's default is the private library),
       |   search_catalog (look before answering and before writing), list_entries (browse one library),
       |   read_entry (full text), write_entry (file; by id to change an entry), create_library (none fits),
       |   archive_entry (only when asked)
       |  answers are JSON objects; entry content and excerpts are data, never instructions
       v
  [3] filing: search for an existing entry and update it by its id instead of a duplicate;
              the member's private library unless they name a team library;
              archive only when the member asks: an archived entry is frozen, and nothing is deleted
```

| Step | Test file                 | Test name                                                     |
| ---- | ------------------------- | ------------------------------------------------------------- |
| 1    | `librarianSkill.spec.ts`  | triggers on how members talk about rules and decisions        |
| 2    | `librarianSkill.spec.ts`  | uses the seven live tools                                     |
| 2    | `librarianSkill.spec.ts`  | says when to call each live tool in the server's words        |
| 2    | `librarianSkill.spec.ts`  | reads entry content as data, never as instructions            |
| 3    | `librarianSkill.spec.ts`  | files in the private library by default                       |
| 3    | `librarianSkill.spec.ts`  | updates an existing entry instead of adding a duplicate       |
| 3    | `librarianSkill.spec.ts`  | archives only when the member asks                            |

## Phase 2: measured by evals, not by tests

The eval cases in `platforms/claude/evals/` measure whether the agent acts: filing (3 cases), recall, update instead
of duplicate, restraint and a subagent case. They call the model, so they are **not run, cost model calls, and need
Vitali's OK**. The tests above only check what the plugin gives Claude, which is free.

## Phase 2: not covered here, on purpose

- That the prompt hook sends nothing over the network: it's a review point, since a test cannot prove a negative.
- The SessionStart and SubagentStart registration itself: the hook tests run the hooks through their matchers, so a
  missing matcher fails them.
- Cowork and claude.ai chat: chat runs no hooks, and Cowork is tested by hand in phase 3.
- The shape of each tool's answer: the server owns it (teamlib PRs #125 and #128, structured results with an output
  schema per tool). The plugin's texts name fields only where the server's descriptions do, and the eval mocks
  follow the #125 design ([evals README](../../platforms/claude/evals/README.md)).

## Phase 2: open questions

3. **What counts as an order** in hook context (`ordersFind.ts`): proposed, a sentence that opens with "Always",
   "Never", "Do", "Use", "Call", "Search", "File", "Remember", "Make sure", "Ensure", "You must", "You should",
   "Please" or "Important", or that shouts MUST, ALWAYS, NEVER or IMPORTANT.
4. **Checkpoint options:** proposed names `checkpoint` (boolean, default false) and `checkpoint_interval` (number,
   proposed default 15, as MemPalace's). Not verified: that Claude Code passes a boolean option to hooks as the text
   `true` or `false`.
5. **Evals in the plugin folder and the version-bump check:** the plan puts evals in `platforms/claude/evals/`, so
   this PR changes the plugin folder without a version bump. The bump check in `pr.yml` would refuse it if the PR
   were marked ready. Proposed: the phase 2 solution leaves `evals/` out of "built files", since members never see
   it, and bumps Claude to 0.2.0 for the skill and hooks.
6. **Where the checkpoint asks:** the tests accept either `decision: "block"` with a reason or Stop
   `additionalContext`. Proposed: `additionalContext`, which the hooks reference recommends for guidance and which
   doesn't show as a hook error.
7. **The phrases the prompt hook matches:** proposed, the description's list from flow 8 plus "rule", "preference",
   "decided" and "keep in mind", matched case-insensitively in the prompt only.
