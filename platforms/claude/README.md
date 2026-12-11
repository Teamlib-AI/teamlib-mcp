# Teamlib for Claude

The Claude plugin `teamlib`, for Claude Code, Cowork and claude.ai chat. It connects Claude to Teamlib, your team's
shared memory: the agent searches it before answering about past work and files decisions, rules and a note of each
session there as entries. It also captures each message you send and the agent's final answer, from the install
on; `/teamlib:setup` tells you what it sends and who can read it.

Install: [INSTALL.md](../../INSTALL.md). Remove: `claude plugin uninstall teamlib@teamlib`.

## What it contains

| Part | What it does |
| --- | --- |
| MCP server `teamlib` | Remote, type http, `https://api.teamlib.ai/mcp`. Sign-in is OAuth through the server: no token, key or header in the plugin. Its tools appear as `mcp__plugin_teamlib_teamlib__<tool>`. |
| Skill `teamlib:librarian` | Used by the agent: search entries and captured conversations before answering about past work; file decisions, rules and session notes as entries with their facts and links to the conversation; archive only when asked. |
| Skill `teamlib:working-with-entries` | Used by the agent: every Teamlib tool that runs through `exec_read_tool` or `exec_write_tool`, with its runner, what it does and its arguments. |
| Commands | `/teamlib:setup`, `/teamlib:search`, `/teamlib:status`, `/teamlib:help`. |
| Hook at session start | After start, resume, `/clear` and compaction: tells the agent where Teamlib's rules are and this session's id, and tells you that capture is on and whether checkpoints are on. |
| Capture hooks | Two MCP-tool hooks: your message when you send it, the agent's final answer when the turn ends, each sent to `save_turn` on the plugin's own server. |
| Hook at the end of each turn | The checkpoint: every 15 of your messages asks the agent once to file the session note and decisions. |
| Hook at session end | Removes this session's message count from the plugin's data folder. |

The session-start, checkpoint and session-end hooks are short POSIX shell scripts in `hooks/`, run with `sh`. They
read only their input, the plugin's options and data folder and your plugin settings, and call no network.

## Options

In `/config`, under Teamlib: **Checkpoints** (on by default) and **Checkpoint interval** (15 of your messages).

## What it sends where

Everything goes to Teamlib at `api.teamlib.ai`, through your sign-in: the capture hooks send each message you type
and the agent's final answer, word for word, with the working folder's path (Teamlib keeps only its last folder
name). Tool calls, thinking and attachments are not sent. Beyond that, only the agent's own Teamlib tool calls reach
Teamlib: the entry being filed, the search being run, the library or entry being asked for.

## For maintainers

Everything except `.claude-plugin/plugin.json`, this README and `CHANGELOG.md` is generated from `shared/` by
`pnpm build`; never edit it here ([build/README.md](../../build/README.md)). The version lives only in
`.claude-plugin/plugin.json`.
