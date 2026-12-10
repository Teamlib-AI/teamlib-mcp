---
name: help
description: Explain what Teamlib does in this session, what it captures, and its commands and switches.
disable-model-invocation: true
---

# Teamlib help

{{note.hiddenTools}}

Tell the member, in plain words and under twenty lines:

- **What Teamlib is:** the team's shared memory. The agent searches it before answering about past work and files
  decisions, rules and a note of each session there as entries.
{{fragment.capture}}
- **Commands:**
  - {{command.setup}}: sign in, choose the organization, turn capture on; safe to run again.
  - {{command.search}} `<words>`: search entries and captured conversations.
  - {{command.status}}: connection, capture on or paused, checkpoints.
{{fragment.captureCommands}}
  - {{command.help}}: this.
{{fragment.switches}}
- **Install, update and removal:** the INSTALL.md file of the Teamlib-AI/teamlib-mcp repository.
