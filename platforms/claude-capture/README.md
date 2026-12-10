# Teamlib capture for Claude Code

Sends each message you type and the agent's final answer to Teamlib, word for word, so your team can find what was
said and decided. Installing it installs the `teamlib` plugin with it, as its dependency, and it is on from the
install; `/teamlib:setup` tells you what it sends and who can read it. Install, pause and removal for every tool: [INSTALL.md](../../INSTALL.md).

## What it sends, and when

| Hook | Event | Sends | To |
| --- | --- | --- | --- |
| Capture message | `UserPromptSubmit` | the message you typed, the session id, the turn id, the client | `save_turn` on the `teamlib` server |
| Capture answer | `Stop` | the agent's final answer of that turn, with the same ids | `save_turn` on the `teamlib` server |
| Session notice | `SessionStart` | nothing; shows you one line that capture is on and how to pause it | - |

- Both capture hooks are of the documented MCP-tool kind: they call a tool on the `teamlib` server you are already
  signed in to. No script, no key, no model tokens. The server answers `{}`, so nothing comes back to the model.
- Not sent: tool calls and their output, thinking, the agent's in-between text, sub-agents, compaction summaries,
  attachments.
- The working folder's path is sent as the project; Teamlib keeps only its last folder name. No other path from
  your machine is sent.
- Who can read it: every member of your capture organization, your default organization.
- Signed out or Teamlib unreachable: the hooks give up after 5 seconds and your session goes on.

## Pause

`/teamlib:pause` disables this plugin and pauses capture on Teamlib's server. Capture stops fully once you type
`/reload-plugins` or start a new session; until then the open session's hooks may still send, and Teamlib discards
what arrives.
`/teamlib:resume` does the reverse. You can also disable or enable the plugin in `/plugin`. Remove capture for
good with `claude plugin uninstall teamlib-capture@teamlib`.

The hooks are generated from [shared/capture.json](../../shared/capture.json) by `pnpm build`; never edit
`hooks/` by hand.
