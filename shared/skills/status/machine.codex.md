Read `~/.codex/config.toml` and find `[plugins."{{capturePlugin}}@teamlib"]`:
   - missing: capture was never installed here (point at {{command.setup}});
   - `enabled = false`: paused on this machine; nothing leaves it (point at {{command.resume}});
   - `enabled = true`: on, once its hooks are trusted in `/hooks`.
