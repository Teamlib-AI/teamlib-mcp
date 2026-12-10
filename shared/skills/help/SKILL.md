---
name: help
description: Explain what Teamlib does in this session, what it captures, and its commands and switches.
disable-model-invocation: true
---

# Teamlib help

Tell the member, in plain words and under twenty lines:

- **What Teamlib is:** the team's shared memory. The agent searches it before answering about past work and files
  decisions, rules and a note of each session there as entries.
- **What is captured** while the `{{capturePlugin}}` plugin is on: each message the member sends and the agent's
  final answer, word for word, sent to the member's capture organization, where every member of that organization
  can read them. Not sent: tool calls and their output, thinking, the agent's in-between text, sub-agents,
  attachments.
- **Commands:**
  - {{command.setup}}: sign in, choose the organization, turn capture on; safe to run again.
  - {{command.search}} `<words>`: search entries and captured conversations.
  - {{command.status}}: connection, capture on or paused, checkpoints.
  - {{command.pause}} and {{command.resume}}: stop or restart capture.
  - {{command.help}}: this.
- **Switches:** checkpoints (on, every 15 messages) change in `/config`, under Teamlib. Capture pauses with
  {{command.pause}}, or by disabling `{{capturePlugin}}` in `/plugin`.
- **Install, update and removal:** the INSTALL.md file of the Teamlib-AI/teamlib-mcp repository.
