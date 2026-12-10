---
name: resume
description: Resume Teamlib capture after a pause.
disable-model-invocation: true
---

<!-- Generated from shared/skills/resume/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Resume Teamlib capture

The member asked to turn capture back on.

Call a Teamlib tool named here directly when it is in your tool list. Teamlib keeps the rest hidden (it lists only its everyday tools, such as `search`, `read_entry` and `write_entry`): run a hidden one through `run_tool` with its `name` and `arguments`, and ask `find_tools` in plain words for its inputs or for a tool not named here. If neither the tool nor `run_tool` is in your tool list, Teamlib does not offer it yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

1. **This machine.** In `~/.codex/config.toml`, set `enabled = true` under `[plugins."teamlib-capture@teamlib"]`, keeping
   everything else as it is. If the section is missing, capture was never set up here: run $teamlib:setup
   instead, which explains what is captured first, and stop.
2. **The server.** Run `resume_capture` through `run_tool`. If `run_tool` is not in your tool list, this
   part is not available yet: say capture is on again on this machine, and that resuming on Teamlib's server is
   not available yet (a pause there, if any, needs the web app).
3. **Report:** capture is on again; it starts in the member's next Codex session. Remind them in one line what is sent and who can read it ($teamlib:help has the details).
