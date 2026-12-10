---
name: help
description: Explain what Teamlib does in this session, what it captures, and its commands and switches.
disable-model-invocation: true
---

<!-- Generated from shared/skills/help/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Teamlib help

Call a Teamlib tool named here directly when it is in your tool list. Teamlib keeps the rest hidden (it lists only its everyday tools, such as `search`, `read_entry` and `write_entry`): run a hidden one through `run_tool` with its `name` and `arguments`, and ask `find_tools` in plain words for its inputs or for a tool not named here. If neither the tool nor `run_tool` is in your tool list, Teamlib does not offer it yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

Tell the member, in plain words and under twenty lines:

- **What Teamlib is:** the team's shared memory. The agent searches it before answering about past work and files
  decisions, rules and a note of each session there as entries.
- **What is captured** while the `teamlib-capture` plugin is on: each message the member sends and the agent's
  final answer, word for word, sent to the member's capture organization, where every member of that organization
  can read them. Not sent: tool calls and their output, thinking, the agent's in-between text, sub-agents,
  attachments. The working folder's path is sent so the project can be named; only its last folder name is kept.
- **Commands:**
  - /teamlib:setup: sign in, check the organization and capture; safe to run again.
  - /teamlib:search `<words>`: search entries and captured conversations.
  - /teamlib:status: connection, capture on or paused, checkpoints.
  - /teamlib:pause and /teamlib:resume: stop or restart capture.
  - /teamlib:help: this.
- **Switches:** checkpoints (on, every 15 messages) change in `/config`, under Teamlib. Capture pauses with
  /teamlib:pause, or by disabling `teamlib-capture` in `/plugin`.
- **Install, update and removal:** the INSTALL.md file of the Teamlib-AI/teamlib-mcp repository.
