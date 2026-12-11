---
name: status
description: Show whether Teamlib is connected, which organization captured sessions go to, whether capture runs on this machine, and the checkpoint setting.
disable-model-invocation: true
---

<!-- Generated from shared/skills/status/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Teamlib status

Check each of these and report them in a short list. Change nothing.

Call a Teamlib tool named here directly when it is in your tool list. Teamlib keeps the rest hidden (it lists only its everyday tools, such as `search`, `read_entry` and `write_entry`): run a hidden one through `run_tool` with its `name` and `arguments` (the working-with-entries skill lists each hidden tool with its arguments), and ask `find_tools` in plain words for its inputs or for a tool not named here. If neither the tool nor `run_tool` is in your tool list, Teamlib does not offer it yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

1. **Sign-in.** Call `list_organizations`. An answer means connected; name the organizations. A sign-in error
   means not connected: point at /teamlib:setup.
2. **Capture on this machine.** Capture runs whenever the `teamlib` plugin is enabled: its hooks send each message and
   final answer. If `claude plugin list --json` still shows the retired `teamlib-capture@teamlib` enabled, say it is
   no longer needed and give the line that removes it: `claude plugin install teamlib@teamlib && claude plugin uninstall teamlib-capture@teamlib`.
3. **Capture on the server.** Run `read_capture_status` through `run_tool`: the capture organization (the member's
   default organization), the last capture and any refusals since. If `captureOn` is false, say that
   owners or admins of that organization switched capture off for all of it, so nothing is kept there. If
   `run_tool` is not in your tool list, this part is not available yet: say so plainly, and report the rest.
4. **Checkpoints.** The session-start note says whether they are on and how often; they change in `/config`,
   under Teamlib.
5. **Hooks that never ran.** Capture on but no capture since this machine started using Teamlib: the member checks
   `/hooks` for the Teamlib hooks and that they are signed in (`/mcp`).

Never print a token, a cookie or a sign-in link that carries one.
