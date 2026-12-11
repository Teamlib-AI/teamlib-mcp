---
name: help
description: Explain what Teamlib does in this session, what it captures, and its commands and switches.
disable-model-invocation: true
---

<!-- Generated from shared/skills/help/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Teamlib help

Call a Teamlib tool named here directly when it is in your tool list. Teamlib keeps the rest hidden (it lists only its everyday tools, such as `search`, `read_entry` and `write_entry`): run a hidden one through `run_tool` with its `name` and `arguments` (the working-with-entries skill lists each hidden tool with its arguments), and ask `find_tools` in plain words for its inputs or for a tool not named here. If neither the tool nor `run_tool` is in your tool list, Teamlib does not offer it yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

Tell the member, in plain words and under twenty lines:

- **What Teamlib is:** the team's shared memory. The agent searches it before answering about past work and files
  decisions, rules and a note of each session there as entries.
- **Capture:** nothing is captured here: this app runs no hooks. The agent's own Teamlib calls, such as an entry it
  files or a search it runs, are all Teamlib receives.
- **Commands:**
  - the install guide (INSTALL.md of Teamlib-AI/teamlib-mcp): sign in, check the organization and capture; safe to run again.
  - the `search` skill `<words>`: search entries and captured conversations.
  - the `status` skill: connection, capture, checkpoints.
  - the `help` skill: this.
- **Switches:** none.
- **Install and update:** the INSTALL.md file of the Teamlib-AI/teamlib-mcp repository. **Remove:** removing the Teamlib server from this app's MCP or connector settings.
