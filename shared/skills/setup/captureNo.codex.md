set `enabled = false` under `[plugins."{{capturePlugin}}@teamlib"]` in `~/.codex/config.toml`, so its hooks never
load, and tell them not to trust the capture hooks in `/hooks`.
