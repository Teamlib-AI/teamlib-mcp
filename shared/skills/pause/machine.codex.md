In `~/.codex/config.toml`, set `enabled = false` under `[plugins."{{capturePlugin}}@teamlib"]`, keeping
   everything else in the file as it is. Codex loads no hook of a disabled plugin, so from the next session on nothing
   leaves this machine. If the section is missing, capture was never on here: say so and skip to step 2.
