---
name: status
description: Show whether Teamlib is connected, which organization captured sessions go to, whether capture is on or paused on this machine and on the server, and the checkpoint setting.
disable-model-invocation: true
---

<!-- Generated from shared/skills/status/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Teamlib status

Check each of these and report them in a short list. Change nothing.

Call a Teamlib tool named here directly when it is in your tool list. One that is not (Teamlib may list only its everyday tools, such as `search`, `read_entry` and `write_entry`) runs through `run_tool` with its `name` and `arguments`; ask `find_tools` in plain words for its inputs or for a tool not named here.

1. **Sign-in.** Call `list_organizations`. An answer means connected; name the organizations. A sign-in error
   means not connected: point at the Teamlib setup file (`platforms/generic/SETUP.md` of Teamlib-AI/teamlib-mcp).
2. **Capture on this machine.** Capture runs on this machine only if the agent tool's hooks call `save_turn`, as step 4
   of the Teamlib setup file set up. Look in the tool's hooks configuration: none means no capture here.
3. **Capture on the server.** Call `read_capture_status`: paused or not, the capture organization (the member's
   default organization), the last capture and any refusals since (such as a plan limit). If `captureOn` is false,
   say that owners or admins of that organization switched capture off for all of it, so nothing is kept there. If the machine and the server disagree, say so: for example
   on here but paused on the server means sessions are sent and dropped; `resume_capture` fixes both.
4. **Checkpoints.** None in this package: the agent files entries as decisions come up, as the librarian skill
   says.
5. **Hooks that never ran.** Capture hooks set up but no capture: check that the tool still runs them and that its
   sign-in to Teamlib holds.

Never print a token, a cookie or a sign-in link that carries one.
