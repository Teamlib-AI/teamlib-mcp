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
- **Capture:** not part of this package, since the plugin directory takes no hooks. It comes with the Teamlib
  plugins of the Teamlib-AI/teamlib-mcp marketplace.
- **Commands:**
  - $teamlib:setup: sign in, check the organization and capture; safe to run again.
  - $teamlib:search `<words>`: search entries and captured conversations.
  - $teamlib:status: connection, capture on or paused, checkpoints.
  - Pause and resume come with capture.
  - $teamlib:help: this.
- **Switches:** none in this package.
- **Install, update and removal:** the INSTALL.md file of the Teamlib-AI/teamlib-mcp repository.
