# Teamlib MCP: agent plugins and marketplace

Teamlib is your team's shared memory. One install on the agent tool a member uses gives them Teamlib there: the
connector to `https://api.teamlib.ai/mcp`, the librarian's rules for when to search and when to file an entry, the
commands and, where the tool runs hooks, automatic capture of each message and final answer. This repo holds that
package for every tool, all built from the same shared texts in `shared/`.

**Install: [INSTALL.md](INSTALL.md).** It is the only place with install steps.

This repo is public and MIT-licensed ([LICENSE](LICENSE)). It holds no secrets ([SECURITY.md](SECURITY.md)).

## What is in it

| Package | Tool | Status |
| --- | --- | --- |
| [`teamlib`](platforms/claude/README.md) | Claude Code, Cowork, claude.ai chat | built, not released: connector, skills, commands, capture, session-start note, checkpoints |
| [`teamlib`](platforms/codex/README.md) | Codex | built, not released: the same, from this repo's Codex marketplace |
| [`teamlib`, directory variant](platforms/codex/README.md) | Codex plugin directory | built, not released: connector and skills, no hooks |
| [Skills](platforms/generic/README.md) | any other app: the Claude app, ChatGPT, Cursor and the rest | built: the skills with plain tool names, next to the connector the app adds |
| Cursor, ChatGPT, Gemini packages | | not built |

**Hooks, disclosed.** `teamlib` runs three small shell hooks that work only on the machine: a note at session start
and after compaction, a checkpoint every 15 of your messages (switchable in `/config`), and a clean-up at session
end. It also runs two MCP-tool hooks, capture, that send each message and the final answer to Teamlib through your
existing sign-in, from the install on. Each plugin's README says what they send.

## For maintainers

- `shared/` the sources, edited by hand; `platforms/` what each tool reads, partly generated; `build/` the build and
  the checks. Rules for agents: [CLAUDE.md](CLAUDE.md). Build and release: [build/README.md](build/README.md).
  Expected behaviour and tests: [build/test/TESTING.md](build/test/TESTING.md).
- The capture contract with Teamlib's server, the one place that names the capture, status and turn tools, is
  [`shared/capture.json`](shared/capture.json).
- Design: [Teamlib agent plugins and marketplace (TMLIB-80): plan](https://github.com/Teamlib-AI/teamlib/pull/44), in
  the Teamlib-AI/teamlib repo. Work follows that repo's process: plan, expected behaviour as failing tests, review,
  then the solution, all as draft PRs.
