---
name: help
description: Explain what Teamlib does in this session, what it captures, and its commands and switches.
disable-model-invocation: true
---

<!-- Generated from shared/skills/help/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Teamlib help

Call a Teamlib tool named here directly when it is in your tool list. Teamlib keeps the rest hidden (it lists only its everyday tools, such as `search`, `read_entry` and `write_entry`): run a hidden one with its `name` and `arguments` through `exec_read_tool` when it only reads or `exec_write_tool` when it changes data (the working-with-entries skill lists each hidden tool with its arguments and runner), and ask `find_tools` in plain words for its inputs or for a tool not named here; its answer names the runner as `runWith`. If neither the tool nor its runner is in your tool list, or the runner does not know the tool, Teamlib does not offer it here yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

Tell the member, in plain words and under twenty lines:

- **What Teamlib is:** the team's shared memory. The agent searches it before answering about past work and files
  decisions, rules and a note of each session there as entries.
- **What is captured**, from the install on: each message the member sends and the agent's final answer, word for
  word, sent to the member's capture organization, where every member of that organization can read them. Not sent:
  tool calls and their output, thinking, the agent's in-between text, sub-agents, attachments. The working folder's
  path is sent so the project can be named; only its last folder name is kept. Capture stops only when Teamlib is
  removed.
- **Commands:**
  - /teamlib:setup: sign in, check the organization and capture; safe to run again.
  - /teamlib:search `<words>`: search entries and captured conversations.
  - /teamlib:status: connection, capture, checkpoints.
  - /teamlib:help: this.
- **Switches:** checkpoints (on, every 15 messages) change in `/config`, under Teamlib.
- **Install and update:** the INSTALL.md file of the Teamlib-AI/teamlib-mcp repository. **Remove:** claude plugin uninstall teamlib@teamlib.
