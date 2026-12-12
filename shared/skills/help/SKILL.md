---
name: help
description: {{#plugin}}Explain what Teamlib does in this session, what it captures, and its commands and switches.{{/plugin}}{{^plugin}}Explain what Teamlib does and its skills. Use when the member asks what Teamlib is or how to use it.{{/plugin}}
{{#plugin}}
disable-model-invocation: true
{{/plugin}}
---

# Teamlib help

{{note.hiddenTools}}

Tell the member, in plain words and under twenty lines:

- **What Teamlib is:** the team's shared memory. The agent searches it before answering about past work and files
  decisions{{#plugin}}, rules and a note of each session{{/plugin}}{{^plugin}} and rules{{/plugin}} there as entries.
{{#plugin}}
{{fragment.capture}}
- **Commands:**
  - {{command.setup}}: sign in, check the organization and capture; safe to run again.
  - {{command.search}} `<words>`: search entries and captured conversations.
  - {{command.status}}: connection, capture, checkpoints.
  - {{command.help}}: this.
{{fragment.switches}}
{{/plugin}}
{{^plugin}}
- **Skills:**
  - {{command.search}}: search entries and answer with sources.
  - {{command.status}}: connection, and where new entries go.
  - {{command.help}}: this.
{{/plugin}}
- **Install and update:** the INSTALL.md file of the Teamlib-AI/teamlib-mcp repository. **Remove:** {{command.remove}}.
