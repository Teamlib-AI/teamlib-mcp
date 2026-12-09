---
name: resume
description: Resume Teamlib capture after a pause.
disable-model-invocation: true
---

<!-- Generated from shared/skills/resume/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Resume Teamlib capture

The member asked to turn capture back on.

Teamlib lists only its everyday tools (`search_catalog`, `read_entry`, `write_entry`). Run any other Teamlib tool named here through `run_tool` with its `name` and `arguments`, and ask `find_tools` in plain words for its inputs or for a tool not named here; call it directly only if it is already in your tool list.

1. **This machine.** In `~/.codex/config.toml`, set `enabled = true` under `[plugins."teamlib-capture@teamlib"]`, keeping
   everything else as it is. If the section is missing, capture was never set up here: run $teamlib:setup
   instead, which explains what is captured first, and stop.
2. **The server.** Call `resume_capture`.
3. **Report:** capture is on again; it starts in the member's next Codex session. Remind them in one line what is sent and who can read it ($teamlib:help has the details).
