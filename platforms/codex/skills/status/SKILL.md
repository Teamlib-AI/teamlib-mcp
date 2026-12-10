---
name: status
description: Show whether Teamlib is connected, which organization captured sessions go to, whether capture is on or paused on this machine and on the server, and the checkpoint setting.
disable-model-invocation: true
---

<!-- Generated from shared/skills/status/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Teamlib status

Check each of these and report them in a short list. Change nothing.

Call a Teamlib tool named here directly when it is in your tool list. Teamlib keeps the rest hidden (it lists only its everyday tools, such as `search`, `read_entry` and `write_entry`): run a hidden one through `run_tool` with its `name` and `arguments`, and ask `find_tools` in plain words for its inputs or for a tool not named here. If neither the tool nor `run_tool` is in your tool list, Teamlib does not offer it yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

1. **Sign-in.** Call `list_organizations`. An answer means connected; name the organizations. A sign-in error
   means not connected: point at $teamlib:setup.
2. **Capture on this machine.** Read `~/.codex/config.toml` and find `[plugins."teamlib-capture@teamlib"]`:
   - missing: capture was never installed here (point at $teamlib:setup);
   - `enabled = false`: paused on this machine; nothing leaves it (point at $teamlib:resume);
   - `enabled = true`: on, once its hooks are trusted in `/hooks`.
3. **Capture on the server.** Run `read_capture_status` through `run_tool`: paused or not, the capture organization (the member's
   default organization), the last capture and any refusals since. If `captureOn` is false,
   say that owners or admins of that organization switched capture off for all of it, so nothing is kept there. If the machine and the server disagree, say so: for example
   on here but paused on the server means sessions are sent and dropped; $teamlib:resume fixes both. If
   `run_tool` is not in your tool list, this part is not available yet: say so plainly, and report the rest.
4. **Checkpoints.** Every 15 messages, unless the member disabled the Teamlib Stop hook in `/hooks`.
5. **Hooks that never ran.** Codex runs a plugin hook only after the member trusts it, and again after an update
   changes it: the member checks `/hooks` for untrusted Teamlib hooks, and `codex mcp list` for the sign-in.

Never print a token, a cookie or a sign-in link that carries one.
