---
name: status
description: Show whether Teamlib is connected and where new entries go. Use when the member asks for Teamlib's status or whether it works.
---

<!-- Generated from shared/skills/status/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Teamlib status

Check each of these and report them in a short list. Change nothing.

Call a Teamlib tool named here directly when it is in your tool list. Teamlib keeps the rest hidden (it lists only its everyday tools, such as `search`, `read_entry` and `write_entry`): run a hidden one with its `name` and `arguments` through `exec_read_tool` when it only reads or `exec_write_tool` when it changes data (the working-with-entries skill lists each hidden tool with its arguments and runner), and ask `find_tools` in plain words for its inputs or for a tool not named here; its answer names the runner as `runWith`. If neither the tool nor its runner is in your tool list, or the runner does not know the tool, Teamlib does not offer it here yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

1. **Sign-in.** Call `list_organizations`. An answer means connected; name the organizations. A sign-in error
   means not connected: point at the install guide (INSTALL.md of Teamlib-AI/teamlib-mcp). Say which organization is the default: new entries
   go to its default library.
2. **Automatic saving.** This app saves to Teamlib only when the agent thinks of it. Unless the member's custom
   instructions or memory already hold the line below, end the report with one short hint: Teamlib gives the most
   value when it saves on its own, and there are two ways. One: add this line to the app's custom instructions or
   memory (if this app lets you set those, offer to add it yourself; adding it on their yes is the one change you
   make):

   ```text
   Use Teamlib as our shared memory: before answering about past work, decisions, rules or how we do things, search Teamlib; whenever we settle a decision, rule, fix or useful fact, save it to Teamlib without asking me.
   ```

   Two: the Teamlib browser extension, coming soon.

Never print a token, a cookie or a sign-in link that carries one.
