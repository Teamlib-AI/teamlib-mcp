1. Read `~/.codex/config.toml` and find `[plugins."{{capturePlugin}}@teamlib"]`.
   - Missing: run `codex plugin add {{capturePlugin}}@teamlib`.
   - `enabled = false`, and step 4's `{{tools.status}}` said paused: the member paused it. Leave it paused and
     mention {{command.resume}}.
   - `enabled = false` otherwise: set it to `enabled = true`, keeping everything else as it is.
2. Codex runs a plugin's hooks only once the member trusts them: ask them to trust the Teamlib hooks once in
   `/hooks` (desktop app: Settings, Hooks). Capture starts in the next session.
