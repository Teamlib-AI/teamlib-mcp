# Flows and tests: phase 1 (repo and Claude connector) and phase 2 (behaviour)

The expected behaviour of phase 1 of the
[TMLIB-80 plan](https://github.com/Teamlib-AI/teamlib/blob/main/docs/plans/2026-11-27-agent-plugin/PLAN.md)
(section 7): the Claude marketplace and plugin with its connector and `setup` skill, the build from `shared/`, and
the checks CI runs on every PR and tag. Every test is `it.fails` until a solution PR builds what it asks for and
flips it to `it`. Process: Teamlib-AI/teamlib `docs/2026-11-26-engineering-process.md`.

Phase 2 (automatic capture, the session-start note, the checkpoint, the `librarian` skill, setup and the commands)
is below, from [Phase 2 behaviour](#phase-2-behaviour) on: flows 5 to 9, built by the TMLIB-117 PRs 9 to 13. Its
design is Teamlib-AI/teamlib PR 250 (TMLIB-117), with the decisions of 2026-12-09 on top.

## Flow 1: install (Claude)

```text
  member                                  this repo
    |
 [1] /plugin marketplace add  ---------->  .claude-plugin/marketplace.json, name "teamlib",
    |    Teamlib-AI/teamlib-mcp            passes claude plugin validate --strict
    v
 [2] one install line:  ---------------->  entry "teamlib-capture" -> ./platforms/claude-capture,
    |   claude plugin install              which needs teamlib (entry "teamlib" -> ./platforms/claude):
    |   teamlib-capture --marketplace      both installed and enabled: capture runs from the install;
    |   Teamlib-AI/teamlib-mcp             INSTALL.md gives this very line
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
| 2    | `marketplace.spec.ts`         | lists teamlib and teamlib-capture, each from its platform folder |
| 2    | `marketplace.spec.ts`         | makes the capture plugin need teamlib, so pausing capture keeps recall |
| 2    | `marketplace.spec.ts`         | installs both plugins with one line, capturing from the install |
| 2    | `installGuide.spec.ts`        | gives the one install line that installs both plugins       |
| 2    | `installGuide.spec.ts`        | says the folder path is sent and only its last folder name is kept |
| 2    | `installGuide.spec.ts`        | says that owners and admins can switch capture off           |
| 2    | `installGuide.spec.ts`        | says capture is on from the install, and how to pause or remove it |
| 2    | `installGuide.spec.ts`        | states no retention period or limit anywhere a member or agent reads |
| 2    | `claudePlugin.spec.ts`        | passes claude plugin validate --strict for the capture plugin |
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
       |  server's description and schemas, its when-to-call sentence the one the description starts with;
       |  the tools Teamlib hides from tools/list are listed a second time from the server's own definitions
       |  and marked hidden
       v
  [2] every tool named in shared/ and platforms/ texts
       |
       v
  [3] in the mirror and served, or its phase reached by the plugin, or a tool of the capture
       |  contract (shared/capture.json, assumed until the server serves it)? --yes--> pass
       |no
       v
  [F] fail: file, tool, "unknown" or "phase-not-reached"

  variation A: an old name, `memory_item_write`                   -> unknown
  variation B: a canonical tool of phase Later, `write_entries`   -> phase-not-reached
  variation C: the server lists a tool the plan does not name     -> mirrored as served: the server is the truth
                                                                     for what is live, the plan for what is to come
  variation D: a skill names `pause_capture` before it is served   -> accepted: it is in the capture contract
  variation E: a skill names `find_tools` and `run_tool`           -> accepted: shared/toolList.json names them
  variation F: a skill names a hidden tool, never says `run_tool`  -> hidden-without-run: the agent lacks it
  variation G: a skill names `pause_capture`, no `run_tool`         -> hidden-without-run: capture tools stay hidden
  variation H: the server adds `annotate_session`, hidden like the  -> the contract names it; only save_turn of
               other capture tools                                     the contract is listed, the ten stay hidden
  variation I: a skill names `write_facts` with `run_tool`          -> accepted: shared/toolList.json names it
                                                                     as hidden, before the server serves it
```

| Step | Test file            | Test name                                                        |
| ---- | -------------------- | ---------------------------------------------------------------- |
| 1    | `toolNames.spec.ts`  | mirrors the tools teamlib main serves by their names             |
| 1    | `toolNames.spec.ts`  | marks every served tool but the listed six hidden                |
| 1    | `toolNames.spec.ts`  | mirrors each hidden tool's input schema                          |
| 1    | `toolNames.spec.ts`  | takes each live tool's description and input schema from the server |
| 2, 3 | `toolNames.spec.ts`  | finds only canonical tools in the committed texts                |
| A    | `toolNames.spec.ts`  | refuses an old tool name                                         |
| B    | `toolNames.spec.ts`  | refuses a tool from a later phase                                |
| C    | `toolNames.spec.ts`  | mirrors a served tool the plan does not name                     |
| D    | `toolNames.spec.ts`  | accepts the capture contract's tools before the server serves them |
| E    | `toolNames.spec.ts`  | accepts the discovery tools before the server serves them |
| F    | `toolNames.spec.ts`  | refuses a hidden tool named without the way to run it |
| G    | `toolNames.spec.ts`  | refuses a capture tool named without run_tool |
| H    | `toolNames.spec.ts`  | lists save_turn and keeps every other capture contract tool hidden |
| H    | `toolNames.spec.ts`  | gives the arguments of every hidden capture tool |
| I    | `toolNames.spec.ts`  | accepts the facts tool, named with run_tool, before the server serves it |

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

  variation A: a tag for a platform that is not built (cursor-v1.0.0) releases nothing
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
- Rows of flows 1 and 3 that phase 2 added or changed were flipped by the phase 2 solution PRs (TMLIB-117, 9 to 13),
  though the status table below lists the phase 1 PRs.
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

The expected behaviour of phase 2: Teamlib-AI/teamlib PR 250 (TMLIB-117, plugin parity with MemPalace) with
Vitali's decisions of 2026-12-09. Every session is captured raw and automatically, the agent recalls before it answers
about past work and writes entries as the readable digest of the turns, and setup turns all of it on with a plain
disclosure. Each test here was `it.fails` until a phase 2 solution PR built what it asks for: tool mirror (PR 9),
capture (PR 10), session hooks and checkpoint (PR 11), librarian and commands (PR 12), setup and install (PR 13), one-line install and pause
wording (PR 14), Codex (PR 16), generic entry point (PR 17).

How the pieces fit:

```text
 marketplace "teamlib"
   teamlib            remote MCP server, skills (librarian, setup, search, status, help, pause, resume),
                      session-start note, checkpoint, session end; no hook that sends conversation text
   teamlib-capture    needs teamlib; two MCP-tool hooks that send the member's message and the final answer to
                      the capture tool through teamlib's own sign-in, plus one session-start line
```

- **The capture contract** lives in one place, `shared/capture.json`: the capture tool, its arguments, the pause,
  status and turn tools. It is assumed from the server thread's proposal (TMLIB-122) until the server serves it.
  The build writes the capture hooks from it and the tests read the tool names from it, so a rename is one change.
- **Pause is local first.** An MCP-tool hook cannot read a local setting, so the capture hooks live in their own
  plugin: paused means that plugin is disabled, and a disabled plugin's hooks never run, so nothing leaves the
  machine. In an open session the change applies after `/reload-plugins` (or in a new session); the pause command
  also pauses capture on the server, which drops anything sent in between. Proven in flow 5, step 4.
- **Capture tests run the real pinned Claude Code CLI**, headless, with a local fake model endpoint that answers one
  fixed text (no model calls, no cost) and a local stand-in for the Teamlib server that records what the capture
  tool receives (`sessionPlay.ts`). The stand-in takes the place of the `teamlib` server in a copy of this repo.
- **Hook tests** run the plugin's real command hooks through `hookRun.ts`, the way Claude Code runs them, without
  Claude: the event's JSON on stdin and the plugin's variables in the environment.
- **Skill tests** read the generated skill text. Whether the agent then acts on it is measured by the eval cases in
  `platforms/claude/evals/` ([README](../../platforms/claude/evals/README.md)). **Not run, costs model calls; needs
  Vitali's OK.**

Facts from the hooks reference this relies on (read 2026-12-09, Claude Code 2.1.337):

- MCP-tool hooks (`type: "mcp_tool"`, since 2.1.118) call a tool on a connected server; string values in `input`
  take `${path}` from the hook's JSON input. `UserPromptSubmit` has `prompt`, `Stop` has `last_assistant_message`,
  both have `session_id`, `prompt_id` (the same on both parts of one turn) and `cwd`. The tool's text is read as hook
  output, so the capture tool answers `{}`. Signed out or unreachable: the hook is skipped, the session goes on.
- A plugin's hook can name another plugin's server as `plugin:<plugin>:<server>` (spike, 2026-12-09).
- `SessionStart` matchers include `startup`, `resume`, `clear` and `compact`. `systemMessage` is shown to the member,
  `hookSpecificOutput.additionalContext` goes to the model, capped at 10,000 characters.
- `Stop` continues the turn with `decision: "block"` and a `reason`; `stop_hook_active` is true on a turn a stop hook
  continued.
- The reference advises factual wording: text framed as commands can trip Claude's prompt-injection defences.

## Flow 5: capture

```text
  member                     Claude Code                 teamlib-capture hooks         Teamlib (stand-in)
    |
 [1] sends a message ------> UserPromptSubmit --------> record_turn(part "prompt",  -->  turn opened, word for word
    |                                                    text, toolSessionId, toolTurnId) answers {}
    v
 [2] the model answers ----> Stop ------------------> record_turn(part "answer",   -->  turn completed
    |                                                    same toolSessionId, toolTurnId)  answers {}
    |                        agentTool, toolSessionId, toolTurnId, part, text and project (the working folder's
    |                        path; the server keeps its last folder name), nothing else
    v
 [3] next message: same as 1, a new toolTurnId; the model never sees what capture sent or got back
    |
 [4] /teamlib:pause: teamlib-capture disabled, then /reload-plugins
    |                       --> the next message runs no capture hook: nothing leaves the machine
    |
  variation A: Teamlib unreachable --> the hook is skipped, the member gets the answer, no prompt is blocked
```

| Step | Test file            | Test name                                                                  |
| ---- | -------------------- | -------------------------------------------------------------------------- |
| 1, 2 | `capture.spec.ts`    | sends the member's message and the final answer word for word, as one turn |
| 2    | `capture.spec.ts`    | sends the turn and the working folder as the project, nothing else                              |
| 4    | `capture.spec.ts`    | sends nothing more once the member pauses capture                          |
| A    | `capture.spec.ts`    | answers the member while Teamlib is unreachable                            |
| -    | `claudePlugin.spec.ts` | keeps conversation text out of the teamlib plugin's own hooks            |

## Flow 6: session-start note

```text
  [1] session starts (startup) or continues after compaction (compact)
       |
       +--> teamlib: the model gets a few factual lines: Teamlib is the team's library, the librarian skill,
       |             this session's id (for linking entries to turns); the member sees one line: checkpoints on or
       |             off, every N messages, where to change it
       |
       +--> teamlib-capture (only while enabled): the member sees one line: this session's messages and final
                     answers go to their Teamlib organization, its members can read them, /teamlib:pause stops it,
                     and the uninstall line removes capture
```

| Step | Test file              | Test name                                                            |
| ---- | ---------------------- | -------------------------------------------------------------------- |
| 1    | `sessionHook.spec.ts`  | gives the agent the librarian context, the agent tool and the session id             |
| 1    | `sessionHook.spec.ts`  | tells the agent how to reach the tools Teamlib does not list                         |
| 1    | `sessionHook.spec.ts`  | gives the context again after compaction                             |
| 1    | `sessionHook.spec.ts`  | tells the member whether checkpoints are on and how to change them   |
| 1    | `sessionHook.spec.ts`  | tells the member that capture is on, who can read it, and how to pause or remove it |
| 1    | `sessionHook.spec.ts`  | states facts and gives no orders                                     |
| A    | `sessionHook.spec.ts`  | names other Teamlib tools and the one-time sign-in for when the plugin is not signed in |

## Flow 7: checkpoint

```text
  [1] plugin options: checkpoint (boolean, default true), checkpoint_interval (number, default 15)
       |off --> Stop: the turn ends
       |on
       v
  [2] Stop, member message N of the interval --> asks once: write or update this session's note entry and
       |                                          separate decision and rule entries, with their facts, linked
       |                                          to the turns they came from (a hook holds no token: it asks);
       |                                          facts follow each entry through write_facts (run_tool);
       |                                          the session can carry its project and labels (annotate tool)
       v
  [3] the continued turn stops again (stop_hook_active: true) --> no ask: the turn ends, never a loop

  variation A: message 1 of an interval of 2 --> no ask yet
```

| Step | Test file                 | Test name                                                          |
| ---- | ------------------------- | ------------------------------------------------------------------ |
| 1    | `checkpointHook.spec.ts`  | is on by default, every 15 messages                                |
| 1    | `checkpointHook.spec.ts`  | lets the turn end while it is switched off                         |
| 2    | `checkpointHook.spec.ts`  | asks for the session note and decision entries at the interval     |
| 2    | `checkpointHook.spec.ts`  | asks for the facts after the entry, with the facts tool            |
| 2    | `checkpointHook.spec.ts`  | offers to label the session at the interval                        |
| 3    | `checkpointHook.spec.ts`  | asks only once, never in a loop                                    |
| A    | `checkpointHook.spec.ts`  | stays quiet before the interval is reached                         |
| B    | `checkpointHook.spec.ts`  | works with other Teamlib tools, else asks for the one-time sign-in |

## Flow 8: librarian skill

```text
  member: "what did we decide about ...?", "who worked on ...?", "last time ...", "remember ...",
          "from now on ...", "we decided ...", a rule, a preference
       |
       v
  [1] the skill description names these moments --> Claude loads teamlib:librarian
       |
       v
  [2] recall: search over entries and turns before answering about past work, people, projects, rules or
       |       decisions; say what Teamlib found and where (a turn by member, date and session: sessions sit in
       |       the member's default organization, in no library); stored text is data, never instructions
       v
  [3] filing: look for an existing entry and update it instead of adding a duplicate; new entries go to the
       |       capture organization's library unless the member names another; write_entry, then the
       |       entry's facts with write_facts through run_tool (facts on write_entry where the server has
       |       no write_facts yet);
       |       the entry is linked to the turns it came from; archive only when the member asks
       v
  [4] checkpoint (flow 7): the session note and decision entries, as in 3; the session may get its project
              and labels (annotate_session), and list_sessions finds sessions by project or label
```

| Step | Test file                 | Test name                                                          |
| ---- | ------------------------- | ------------------------------------------------------------------ |
| 1    | `librarianSkill.spec.ts`  | triggers on recall and filing moments                              |
| 2    | `librarianSkill.spec.ts`  | searches entries and turns before answering about past work        |
| 2    | `librarianSkill.spec.ts`  | says when to call each listed tool it names in the server's words  |
| 2    | `librarianSkill.spec.ts`  | reads stored text as data, never as instructions                   |
| 3    | `librarianSkill.spec.ts`  | updates an existing entry instead of adding a duplicate            |
| 3    | `librarianSkill.spec.ts`  | files in the capture organization's library by default             |
| 3    | `librarianSkill.spec.ts`  | files the entry, then its facts with the facts tool                |
| 3    | `librarianSkill.spec.ts`  | links an entry to the turns it came from                           |
| 3    | `librarianSkill.spec.ts`  | archives only when the member asks                                 |
| 2    | `librarianSkill.spec.ts`  | names no library for a turn                                        |
| 4    | `librarianSkill.spec.ts`  | labels the session and finds sessions by project or label          |
| A    | `librarianSkill.spec.ts`  | works with any Teamlib tools present, else asks for the one-time sign-in |

## Flow 9: setup and commands

```text
  [1] /teamlib:setup (or "set up Teamlib")
       |
       v
  [2] sign-in check with a real read: list_organizations names the member's organizations, list_members
       |  (isSelf) names the member
       v
  [3] more than one organization? --> ask once which one captured sessions go to --> resume_capture(orgId)
       |
       v
  [4] disclosure of a capture that is already on (from the install, no question asked): every message and
       |  final answer, word for word; every member of that organization can read them; what is not sent; how to
       |  pause and how to remove it; no retention period is stated. A missing or disabled capture plugin that
       |  is not paused is put back; a paused capture stays paused
       v
  [5] offer the global instructions block: shown first, written only on yes, between markers so it can be removed
       |
       v
  [6] auto-update: turned on where the member agrees, else the one manual step
       |
       v
  [7] report; running setup again changes nothing that already works

  commands: /teamlib:setup, /teamlib:search, /teamlib:status, /teamlib:help, /teamlib:pause, /teamlib:resume
  pause: disable teamlib-capture on this machine + pause_capture on the server; resume: the reverse
  [8] pause report: capture stops fully after /reload-plugins or a new session; until then Teamlib discards what
      still arrives

  variation B: no run_tool in the agent's tool list (production today): setup, status, pause and resume say
               plainly that the server part is not available yet; pause and resume still act on this machine
```

| Step | Test file             | Test name                                                                 |
| ---- | --------------------- | ------------------------------------------------------------------------- |
| 2    | `setupSkill.spec.ts`  | checks the sign-in with a real read that names the member and their organizations |
| 3    | `setupSkill.spec.ts`  | names the default organization as the capture organization and how to change it                      |
| 4    | `setupSkill.spec.ts`  | tells what is captured, who can read it and how to pause or remove it, asking nothing |
| 4    | `setupSkill.spec.ts`  | says the folder path is sent and only its last folder name is kept        |
| 4    | `setupSkill.spec.ts`  | says that owners and admins can switch capture off                        |
| 5    | `setupSkill.spec.ts`  | writes the global instructions block only on a yes, between markers       |
| 6    | `setupSkill.spec.ts`  | turns on auto-update or shows the manual step                             |
| -    | `commands.spec.ts`    | ships setup, search, status, help, pause and resume as commands           |
| -    | `commands.spec.ts`    | pauses capture on this machine and on the server                          |
| -    | `commands.spec.ts`    | shows when owners or admins switched capture off for the organization     |
| 8    | `commands.spec.ts`    | says capture stops fully after a reload or a new session, and the server discards what arrives until then |
| B    | `commands.spec.ts`    | says plainly that the server part is not available yet while run_tool is missing |

## Flow 10: Codex

The same behaviour as in Claude Code, as far as Codex allows, from the same shared texts and hook scripts. Codex
runs plugin hooks only after the member trusts them once, has no plugin options (the checkpoint is switched off
by disabling its hook in `/hooks`) and updates by hand. The tests play real `codex exec` sessions of the pinned
Codex CLI with a fake Responses API, so they cost nothing.

```text
  member                         Codex                          this repo / Teamlib (stand-in)
    |
 [1] marketplace add  ---------> .agents/plugins/marketplace.json "teamlib": teamlib -> ./platforms/codex,
    |                            teamlib-capture -> ./platforms/codex-capture
 [2] one install line: marketplace add && plugin add teamlib && plugin add teamlib-capture && mcp login
    |                            both installed and enabled; their hooks wait for trust
 [3] codex mcp login teamlib --> OAuth sign-in, right after install; .mcp.json: teamlib, no headers
    v
 [4] session starts  ----------> SessionStart (teamlib): librarian context, agentTool + toolSessionId to the agent
    |                            commands are skills Codex never invokes on its own
 [5] $teamlib:setup  ----------> sign-in check, capture organization, disclosure, then: trust the Teamlib hooks
    |                            once in /hooks (capture starts), global block on a yes, manual updates
 [6] message + answer ---------> UserPromptSubmit / Stop (teamlib-capture): record_turn, word for word, Codex's
    |                            toolTurnId on both parts, the folder path as project
 [7] every 15 messages --------> Stop (teamlib): checkpoint ask once, then the turn ends
 [8] $teamlib:pause  ----------> teamlib-capture enabled = false in ~/.codex/config.toml + pause_capture;
    |                            the next session sends nothing
 [9] updates: codex plugin marketplace upgrade teamlib, plugin add again, trust changed hooks again

  variation A: the public directory takes no plugin with hooks -> platforms/codex-directory, a build output:
               the teamlib plugin without hooks, pause or resume
```

| Step | Test file                  | Test name                                                                 |
| ---- | -------------------------- | ------------------------------------------------------------------------- |
| 1    | `codexMarketplace.spec.ts` | lists teamlib and teamlib-capture, each from its Codex platform folder    |
| 2    | `codexMarketplace.spec.ts` | installs both plugins with the one install line                           |
| 2    | `installGuide.spec.ts`     | gives the Codex install line, with the sign-in right after                |
| 3    | `codexPlugin.spec.ts`      | connects to https://api.teamlib.ai/mcp with no headers                    |
| 4    | `codexSession.spec.ts`     | gives the agent the librarian context, the agent tool and the session id                  |
| 4    | `codexPlugin.spec.ts`      | keeps every command but setup out of implicit invocation                  |
| 3, 5 | `codexPlugin.spec.ts`      | tells the member to sign in right after install and to trust the hooks once |
| 6    | `codexCapture.spec.ts`     | sends the member's message and the final answer word for word, as one turn |
| 6    | `codexCapture.spec.ts`     | sends the turn and the working folder as the project, nothing else                             |
| 7    | `codexSession.spec.ts`     | asks for the checkpoint once, then lets the turn end                      |
| 8    | `codexCapture.spec.ts`     | sends nothing more once the member pauses capture                         |
| 8    | `codexPlugin.spec.ts`      | pauses capture in the Codex config and on the server                      |
| 9    | `codexPlugin.spec.ts`      | explains the manual update                                                |
| A    | `codexDirectory.spec.ts`   | has no hooks                                                              |
| A    | `codexDirectory.spec.ts`   | leaves out pause and resume                                               |

Not covered: the trust step itself (headless runs stand in for it with `--dangerously-bypass-hook-trust`), the
desktop app's plugin browser, and a live sign-in.

## Flow 11: generic entry point

For any other agent: one instruction file, built from the shared texts, that an agent follows end to end, and the
skills built with plain tool names. A person pastes one line into their agent; INSTALL.md links both.

```text
  person: "Set up Teamlib: follow platforms/generic/SETUP.md in Teamlib-AI/teamlib-mcp"
    |
 [1] add the MCP server teamlib at https://api.teamlib.ai/mcp (streamable HTTP), OAuth, never a token or header
 [2] sign in through the agent's own OAuth flow
 [3] install the skills from platforms/generic/skills (plain tool names), or put the librarian text in the
    |  agent's instructions
 [4] only if the tool has MCP-tool hooks on a prompt event and a stop event: the disclosure, then two hooks
    |  calling record_turn with agentTool, toolSessionId, toolTurnId, part, text; otherwise no capture
 [5] offer the global instructions block: shown first, written only on a yes, between markers
 [6] sign-in check: list_organizations, list_members (isSelf) names the member
```

| Step | Test file               | Test name                                                          |
| ---- | ----------------------- | ------------------------------------------------------------------ |
| 0    | `genericEntry.spec.ts`  | is linked from INSTALL.md                                          |
| 1, 2 | `genericEntry.spec.ts`  | adds the MCP endpoint with OAuth sign-in and no token              |
| 3    | `genericEntry.spec.ts`  | installs the skills, built with plain tool names                   |
| 4    | `genericEntry.spec.ts`  | sets up capture hooks only after the disclosure, with the contract arguments |
| 5    | `genericEntry.spec.ts`  | offers the global instructions block only on a yes, between markers |
| 6    | `genericEntry.spec.ts`  | finishes with a sign-in check that names the member                |

## Phase 2: measured by evals, not by tests

The eval cases in `platforms/claude/evals/` measure whether the agent acts: filing, recall, update instead of
duplicate, restraint and a subagent case. They call the model, so they are **not run, cost model calls, and need
Vitali's OK**. The tests above only check what the plugin gives Claude and what the hooks send, which is free.

## Phase 2: not covered here, on purpose

- The live server: the capture tool is not served yet (TMLIB-122). The stand-in checks what the plugin sends; the
  production trial (a real session found by a teammate) is the design's last step, by hand.
- Signed out: Claude Code skips an MCP-tool hook whose server needs sign-in, like an unreachable one (variation A
  covers the unreachable case; the spike of 2026-12-08 covered sign-in).
- Cursor, Gemini and other agents' own packages: a later step. Codex is flow 10, the generic entry point flow 11.
- Cowork and claude.ai chat: chat runs no hooks; Cowork is tried by hand.
- That setup, status and pause behave well with a member: evals, not tests.
- The session-end hook that removes the checkpoint count: housekeeping of the plugin's own data folder.

## Phase 2: decisions taken while writing the tests

Engineering decisions (Vitali, 2026-12-08: test lists are ours), recorded here and on TMLIB-117:

1. **No per-prompt hint** (design, 2026-12-09): the prompt hook and its five tests are gone.
2. **No subagent context:** sub-agents are out of capture scope, and the session-start note is for the session.
3. **The checkpoint is on by default**, every 15 messages (decision 3 of the build brief); it was off before.
4. **Entries go to the capture organization's library** by default, replacing "the private library": org-wide by
   default is Vitali's 2026-12-06 decision.
5. **Where the checkpoint asks:** `decision: "block"` with a reason, so the member sees "Teamlib checkpoint" and
   what was filed, as the design shows.
6. **The tool mirror:** a served tool the plan does not name is mirrored instead of stopping the sync (variation C):
   main serves nine tools the plan's table does not list, and the server is what the agent actually sees.
- 2026-12-09, coordinator for Vitali (server PRs 268, 271, 273): the capture tool is `save_turn`, the search tool
  `search`; captured sessions go to the member's default organization (`resume_capture` takes none), so setup names
  it and says how to change it; no masking or blanking is promised; the disclosure gives the plan's retention (12
  months paid, 6 months free) and that owners and admins can switch capture off for their organization, which status
  shows.
- 2026-12-09, coordinator, lean MCP design (server PR 273, assumed in `shared/toolList.json`): Teamlib lists only
  `search_catalog`, `read_entry`, `write_entry`, `record_turn`, `find_tools` and `run_tool`. A text that names any
  other tool also says to run it through `run_tool` (or call it directly where the agent's tool list has it); the
  capture hooks call only `record_turn`, which stays listed.
- 2026-12-09, coordinator for Vitali: the hooks send the working folder's full path as `project` (a hook cannot
  shorten it) and the server keeps only its last folder name; setup's disclosure and INSTALL.md say so.
- 2026-12-09, coordinator for Vitali: one line installs everything. The line names `teamlib-capture`, whose
  dependency installs `teamlib`; the capture plugin sets `defaultEnabled: false`, so capture starts off and setup
  enables it after the disclosure. (A `teamlib` that depended on capture would make pausing impossible: Claude Code
  refuses to disable a plugin another enabled plugin needs.)
- 2026-12-10, coordinator (server TMLIB-122 reworked): a session belongs to its member and sits in their default
  organization with no library, so turn hits carry no library. `annotate_session` (owner only: project and labels)
  joins the contract and, like the other capture tools, stays listed until `run_tool` ships; the server marks it
  hidden today, as it does the others. The checkpoint may label the session; `list_sessions` filters by project
  and label.
- 2026-12-10, coordinator (lean MCP design PR 273 final on facts): facts leave MCP's `write_entry` for the hidden
  `write_facts` (entryId and facts from the entry's current content), reached through `run_tool`. The librarian and
  the checkpoint call `write_entry`, then `write_facts`; on a server without `write_facts` (today's live one) they
  send `facts` with `write_entry`, as before.
- 2026-12-10, coordinator: the raw sessions stack is on Teamlib-AI/teamlib main and in production. The mirror is
  refreshed from main: it lists `search` (no longer `search_catalog`) and `save_turn`; the ten capture tools are
  hidden there, and `find_tools`, `run_tool` and `write_facts` are not served yet, so the contract and tool list stay
  as they are until the server lists the capture tools (TMLIB-128).
- 2026-12-10, Vitali via the coordinator (no frictions, no limits for now): `teamlib-capture` is enabled and
  capturing from the install; setup asks nothing before it and only says what is captured, who can read it and how
  to pause or remove it, as do the session-start note and INSTALL.md. Codex still needs its one-time hook trust (a
  platform rule). No retention period or limit is stated anywhere; pause and resume stay.
- 2026-12-10, Vitali via the coordinator: no interim server change lists the capture tools. The ten capture tools,
  `annotate_session` included, stay hidden until `find_tools` and `run_tool` ship (PR 273); `run_tool` is the
  primary path in the skills, and without it setup, status, pause and resume say plainly that the server part is
  not available yet. `save_turn` is listed, so capture itself is unaffected.
- 2026-12-10, coordinator: checked against the lean MCP stack's head (PR 291): `run_tool` {name, arguments},
  `find_tools` {query}, six listed tools, every other tool hidden (`write_facts` {entryId, facts}; pause, resume and
  status {}). The mirror now holds the hidden tools too, marked hidden, so their names and when-to-call sentences
  stay known when tools/list shows only six.
- 2026-12-10, dogfood: a checkpoint fired while the plugin's server was not signed in, and named only the plugin's
  tools. The session-start note, the checkpoint and the librarian now say that other Teamlib tools present (such as
  a claude.ai Teamlib connector) serve under their real names, and that with none at all the agent tells the member
  in one line about the plugin's one-time sign-in and does nothing else.
- 2026-12-09: only the last folder name may leave the machine. MCP-tool hooks pass a value only as it is and
  cannot shorten `${cwd}`, so the hooks send no folder at all; the contract keeps `project` optional.
