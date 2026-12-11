The plugin's own hooks send it, once the member trusts them: ask them to trust the Teamlib hooks once in `/hooks`
(desktop app: Settings, Hooks). Capture starts in the next session. If `~/.codex/config.toml` still has
`[plugins."teamlib-capture@teamlib"]`, that retired plugin is no longer needed: run
`{{command.legacyCaptureRemove}}`.
