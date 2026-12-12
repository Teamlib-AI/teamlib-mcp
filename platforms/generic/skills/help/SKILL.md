---
name: help
description: Explain what Teamlib does and its skills. Use when the member asks what Teamlib is or how to use it.
---

<!-- Generated from shared/skills/help/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Teamlib help

Call a Teamlib tool named here directly when it is in your tool list. Teamlib keeps the rest hidden (it lists only its everyday tools, such as `search`, `read_entry` and `write_entry`): run a hidden one with its `name` and `arguments` through `exec_read_tool` when it only reads or `exec_write_tool` when it changes data (the working-with-entries skill lists each hidden tool with its arguments and runner), and ask `find_tools` in plain words for its inputs or for a tool not named here; its answer names the runner as `runWith`. If neither the tool nor its runner is in your tool list, or the runner does not know the tool, Teamlib does not offer it here yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

Tell the member, in plain words and under twenty lines:

- **What Teamlib is:** the team's shared memory. The agent searches it before answering about past work and files
  decisions and rules there as entries.
- **Skills:**
  - the `search` skill: search entries and answer with sources.
  - the `status` skill: connection, and where new entries go.
  - the `help` skill: this.
- **Install and update:** the INSTALL.md file of the Teamlib-AI/teamlib-mcp repository. **Remove:** removing the Teamlib server from this app's MCP or connector settings.
