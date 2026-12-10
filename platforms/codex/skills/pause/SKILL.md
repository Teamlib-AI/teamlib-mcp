---
name: pause
description: Pause Teamlib capture, so this machine stops sending messages and answers to Teamlib.
disable-model-invocation: true
---

<!-- Generated from shared/skills/pause/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Pause Teamlib capture

The member asked to pause capture. Do both steps, then report.

Call a Teamlib tool named here directly when it is in your tool list. Teamlib keeps the rest hidden (it lists only its everyday tools, such as `search`, `read_entry` and `write_entry`): run a hidden one through `run_tool` with its `name` and `arguments`, and ask `find_tools` in plain words for its inputs or for a tool not named here. If neither the tool nor `run_tool` is in your tool list, Teamlib does not offer it yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

1. **This machine.** In `~/.codex/config.toml`, set `enabled = false` under `[plugins."teamlib-capture@teamlib"]`, keeping
   everything else in the file as it is. Codex loads no hook of a disabled plugin, so from the next session on nothing
   leaves this machine. If the section is missing, capture was never on here: say so and skip to step 2.
2. **The server.** Run `pause_capture` through `run_tool`. Teamlib then drops anything still sent, on this
   and every other machine of the member, until they resume. If `run_tool` is not in your tool list, this part
   is not available yet: the report then says capture is paused on this machine only, and that pausing on
   Teamlib's server is not available yet.
3. **Report** plainly, in these words or close to them: "Capture is paused here and on Teamlib's server. It stops
   fully once you start a new Codex session. Until then this session's hooks may still send a
   message or an answer, and Teamlib discards what arrives, so nothing is kept. $teamlib:resume turns it back
   on."

Pausing changes nothing else: search, entries and checkpoints keep working.
