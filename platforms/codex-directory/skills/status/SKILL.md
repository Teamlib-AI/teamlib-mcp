---
name: status
description: Show whether Teamlib is connected, which organization captured sessions go to, whether capture runs on this machine, and the checkpoint setting.
disable-model-invocation: true
---

<!-- Generated from shared/skills/status/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Teamlib status

Check each of these and report them in a short list. Change nothing.

Call a Teamlib tool named here directly when it is in your tool list. Teamlib keeps the rest hidden (it lists only its everyday tools, such as `search`, `read_entry` and `write_entry`): run a hidden one with its `name` and `arguments` through `exec_read_tool` when it only reads or `exec_write_tool` when it changes data (the working-with-entries skill lists each hidden tool with its arguments and runner), and ask `find_tools` in plain words for its inputs or for a tool not named here; its answer names the runner as `runWith`. If neither the tool nor its runner is in your tool list, or the runner does not know the tool, Teamlib does not offer it here yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

1. **Sign-in.** Call `list_organizations`. An answer means connected; name the organizations. A sign-in error
   means not connected: point at $teamlib:setup.
2. **Capture on this machine.** This package has no capture: the plugin directory takes no hooks. Capture comes with the
   Teamlib plugin of the Teamlib-AI/teamlib-mcp marketplace.
3. **Capture on the server.** Run `read_capture_status` through `exec_read_tool`: the capture organization (the member's
   default organization), the last capture and any refusals since. If `captureOn` is false, say that
   owners or admins of that organization switched capture off for all of it, so nothing is kept there. If
   it is not available (no `exec_read_tool` in your tool list, or it does not know the tool), this part is
   not available yet: say so plainly, and report the rest.
4. **Checkpoints.** None in this package: the agent files entries as decisions come up.
5. **Hooks that never ran.** This package has no hooks.

Never print a token, a cookie or a sign-in link that carries one.
