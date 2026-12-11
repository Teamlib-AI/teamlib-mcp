# Teamlib MCP: agent plugins and marketplace

**Paste this into your agent** (Claude chat, Cowork, Claude Code, Codex or any other) to install Teamlib:

```text
Install Teamlib for me: read https://raw.githubusercontent.com/Teamlib-AI/teamlib-mcp/main/INSTALL.md and follow its "For the agent" steps.
```

Teamlib is your team's shared memory. One install on the agent tool a member uses gives them Teamlib there: the
connector to `https://api.teamlib.ai/mcp`, the librarian's rules for when to search and when to file an entry, the
commands and, where the tool runs hooks, automatic capture of each message and final answer. This repo holds that
package for every tool, all built from the same shared texts in `shared/`.

**Install, update, pause and remove: [INSTALL.md](INSTALL.md).** It is the only place with install steps.

This repo is public and MIT-licensed ([LICENSE](LICENSE)). It holds no secrets ([SECURITY.md](SECURITY.md)).

## What is in it

| Package | Tool | Status |
| --- | --- | --- |
| [`teamlib`](platforms/claude/README.md) | Claude Code, Cowork, claude.ai chat | built, not released: connector, librarian, setup, search, status, help, pause and resume, session-start note, checkpoints |
| [`teamlib-capture`](platforms/claude-capture/README.md) | Claude Code | built, not released: the two capture hooks |
| Codex, Cursor, ChatGPT, Gemini | | not built; Codex and a generic entry point come next |

**Hooks, disclosed.** `teamlib` runs three small shell hooks that work only on the machine: a note at session start
and after compaction, a checkpoint every 15 of your messages (switchable in `/config`), and a clean-up at session
end. `teamlib-capture` runs two MCP-tool hooks that send each message and the final answer to Teamlib through your
existing sign-in. Both are described, with what they send, in each plugin's README and in [INSTALL.md](INSTALL.md).

## For maintainers

- `shared/` the sources, edited by hand; `platforms/` what each tool reads, partly generated; `build/` the build and
  the checks. Rules for agents: [CLAUDE.md](CLAUDE.md). Build and release: [build/README.md](build/README.md).
  Expected behaviour and tests: [build/test/TESTING.md](build/test/TESTING.md).
- The capture contract with Teamlib's server, the one place that names the capture, pause and turn tools, is
  [`shared/capture.json`](shared/capture.json).
- Design: [Teamlib agent plugins and marketplace (TMLIB-80): plan](https://github.com/Teamlib-AI/teamlib/pull/44), in
  the Teamlib-AI/teamlib repo. Work follows that repo's process: plan, expected behaviour as failing tests, review,
  then the solution, all as draft PRs.
