---
name: status
description: Show whether Teamlib is connected, which organization captured sessions go to, whether capture is on or paused on this machine and on the server, and the checkpoint setting.
disable-model-invocation: true
---

<!-- Generated from shared/skills/status/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Teamlib status

Check each of these and report them in a short list. Change nothing.

Teamlib lists only its everyday tools (`search`, `read_entry`, `write_entry`). Run any other Teamlib tool named here through `run_tool` with its `name` and `arguments`, and ask `find_tools` in plain words for its inputs or for a tool not named here; call it directly only if it is already in your tool list.

1. **Sign-in.** Call `list_organizations`. An answer means connected; name the organizations. A sign-in error
   means not connected: point at $teamlib:setup.
2. **Capture on this machine.** Read `~/.codex/config.toml` and find `[plugins."teamlib-capture@teamlib"]`:
   - missing: capture was never installed here (point at $teamlib:setup);
   - `enabled = false`: paused on this machine; nothing leaves it (point at $teamlib:resume);
   - `enabled = true`: on, once its hooks are trusted in `/hooks`.
3. **Capture on the server.** Call `read_capture_status`: paused or not, the capture organization (the member's
   default organization), the last capture and any refusals since (such as a plan limit). If `captureOn` is false,
   say that owners or admins of that organization switched capture off for all of it, so nothing is kept there. If the machine and the server disagree, say so: for example
   on here but paused on the server means sessions are sent and dropped; $teamlib:resume fixes both.
4. **Checkpoints.** Every 15 messages, unless the member disabled the Teamlib Stop hook in `/hooks`.
5. **Hooks that never ran.** Codex runs a plugin hook only after the member trusts it, and again after an update
   changes it: the member checks `/hooks` for untrusted Teamlib hooks, and `codex mcp list` for the sign-in.

Never print a token, a cookie or a sign-in link that carries one.
