# Teamlib capture for Claude Code

Sends each message you type and the agent's final answer to Teamlib, word for word, so your team can find what was
said and decided. It needs the `teamlib` plugin and its sign-in; setup (`/teamlib:setup`) installs it after telling you
what it sends. Install, pause and removal for every tool: [INSTALL.md](../../INSTALL.md).

## What it sends, and when

| Hook | Event | Sends | To |
| --- | --- | --- | --- |
| Capture message | `UserPromptSubmit` | the message you typed, the session id, the turn id, the working folder, the client | `record_turn` on the `teamlib` server |
| Capture answer | `Stop` | the agent's final answer of that turn, with the same ids | `record_turn` on the `teamlib` server |
| Session notice | `SessionStart` | nothing; shows you one line that capture is on and how to pause it | - |

- Both capture hooks are of the documented MCP-tool kind: they call a tool on the `teamlib` server you are already
  signed in to. No script, no key, no model tokens. The server answers `{}`, so nothing comes back to the model.
- Not sent: tool calls and their output, thinking, the agent's in-between text, sub-agents, compaction summaries,
  attachments.
- Who can read it: every member of your capture organization, the one setup asked for.
- Signed out or Teamlib unreachable: the hooks give up after 5 seconds and your session goes on.

## Pause

`/teamlib:pause` disables this plugin, so its hooks stop running and nothing leaves your machine; type
`/reload-plugins` for the open session (new sessions start paused). It also pauses capture on the server as a backstop.
`/teamlib:resume` does the reverse. You can also disable or enable the plugin in `/plugin`.

The hooks are generated from [shared/capture.json](../../shared/capture.json) by `pnpm build`; never edit
`hooks/` by hand.
