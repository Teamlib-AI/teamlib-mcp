---
name: pause
description: Pause Teamlib capture, so this machine stops sending messages and answers to Teamlib.
disable-model-invocation: true
---

<!-- Generated from shared/skills/pause/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Pause Teamlib capture

The member asked to pause capture. Do both steps, then report.

Call a Teamlib tool named here directly when it is in your tool list. One that is not (Teamlib may list only its everyday tools, such as `search`, `read_entry` and `write_entry`) runs through `run_tool` with its `name` and `arguments`; ask `find_tools` in plain words for its inputs or for a tool not named here.

1. **This machine.** In `~/.codex/config.toml`, set `enabled = false` under `[plugins."teamlib-capture@teamlib"]`, keeping
   everything else in the file as it is. Codex loads no hook of a disabled plugin, so from the next session on nothing
   leaves this machine. If the section is missing, capture was never on here: say so and skip to step 2.
2. **The server.** Call `pause_capture`. Teamlib then drops anything still sent, on this and every other machine
   of the member, until they resume.
3. **Report** plainly, in these words or close to them: "Capture is paused here and on Teamlib's server. It stops
   fully once you start a new Codex session. Until then this session's hooks may still send a
   message or an answer, and Teamlib discards what arrives, so nothing is kept. $teamlib:resume turns it back
   on."

Pausing changes nothing else: search, entries and checkpoints keep working.
