---
name: help
description: {{#capture}}Explain what Teamlib does in this session, what it captures, and its commands and switches.{{/capture}}{{^capture}}Explain what Teamlib does and its skills. Use when the member asks what Teamlib is or how to use it.{{/capture}}
{{#plugin}}
disable-model-invocation: true
{{/plugin}}
---

# Teamlib help

{{note.hiddenTools}}

Tell the member, in plain words and under twenty lines:

- **What Teamlib is:** the team's shared memory. The agent searches it before answering about past work and files
  decisions{{#capture}}, rules and a note of each session{{/capture}}{{^capture}} and rules{{/capture}} there as entries.
{{#capture}}
{{fragment.capture}}
- **Commands:**
  - {{command.setup}}: sign in, check the organization and capture; safe to run again.
  - {{command.search}} `<words>`: search entries and captured conversations.
  - {{command.status}}: connection, capture, checkpoints.
  - {{command.help}}: this.
{{fragment.switches}}
{{/capture}}
{{^capture}}
{{#plugin}}
- **Commands:**
  - {{command.setup}}: sign in and check the organization; safe to run again.
  - {{command.search}} `<words>`: search entries and answer with sources.
{{/plugin}}
{{^plugin}}
- **Skills:**
  - {{command.search}}: search entries and answer with sources.
{{/plugin}}
  - {{command.status}}: connection, and where new entries go.
  - {{command.help}}: this.
{{/capture}}
- **Install and update:** the INSTALL.md file of the Teamlib-AI/teamlib-mcp repository. **Remove:** {{command.remove}}.
