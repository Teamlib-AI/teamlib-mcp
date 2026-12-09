# Teamlib for Claude

The Claude plugin `teamlib`, for Claude Code, Cowork and claude.ai chat. It connects Claude to Teamlib, your team's
shared memory: the agent searches it before answering about past work and files decisions, rules and a note of each
session there as entries. Automatic capture of your messages is the separate plugin
[`teamlib-capture`](../claude-capture/README.md): the one install line installs both, with capture off, and
`/teamlib:setup` turns capture on after telling you what it sends.

Install, update, pause and removal: [INSTALL.md](../../INSTALL.md).

## What it contains

| Part | What it does |
| --- | --- |
| MCP server `teamlib` | Remote, type http, `https://api.teamlib.ai/mcp`. Sign-in is OAuth through the server: no token, key or header in the plugin. Its tools appear as `mcp__plugin_teamlib_teamlib__<tool>`. |
| Skill `teamlib:librarian` | Used by the agent: search entries and captured conversations before answering about past work; file decisions, rules and session notes as entries with their facts and links to the conversation; archive only when asked. |
| Commands | `/teamlib:setup`, `/teamlib:search`, `/teamlib:status`, `/teamlib:help`, `/teamlib:pause`, `/teamlib:resume`. |
| Hook at session start | After start, resume, `/clear` and compaction: tells the agent where Teamlib's rules are and this session's id, and tells you whether checkpoints are on. |
| Hook at the end of each turn | The checkpoint: every 15 of your messages asks the agent once to file the session note and decisions. |
| Hook at session end | Removes this session's message count from the plugin's data folder. |

The three hooks are short POSIX shell scripts in `hooks/`, run with `sh`. They read only their input, the plugin's
options and its data folder, and call no network: no conversation text leaves the machine through them.

## Options

In `/config`, under Teamlib: **Checkpoints** (on by default) and **Checkpoint interval** (15 of your messages).

## What it sends where

Only the agent's Teamlib tool calls reach Teamlib, at `api.teamlib.ai`: the entry being filed, the search being run,
the library or entry being asked for. Capture, if you turned it on, is the `teamlib-capture` plugin's.

## For maintainers

Everything except `.claude-plugin/plugin.json`, this README and `CHANGELOG.md` is generated from `shared/` by
`pnpm build`; never edit it here ([build/README.md](../../build/README.md)). The version lives only in
`.claude-plugin/plugin.json`.
