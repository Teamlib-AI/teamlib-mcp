1. Read `~/.codex/config.toml` and find `[plugins."{{capturePlugin}}@teamlib"]`.
   - Missing: run `codex plugin add {{capturePlugin}}@teamlib`.
   - `enabled = false`, and step 4's `{{tools.status}}` said paused: the member paused it. Leave it paused and
     mention {{command.resume}}.
   - `enabled = false` otherwise: set it to `enabled = true`, keeping everything else as it is.
2. Codex runs a plugin's hooks only after the member trusts them once, so this is the step that turns capture on.
   Ask the member to open `/hooks` (in the desktop app: Settings, Hooks) and trust the Teamlib hooks: the
   session-start note, the checkpoint and the session end of `teamlib`, and the two capture hooks of
   `{{capturePlugin}}`. Codex asks again whenever an update changes a hook. Capture starts in the next session.
