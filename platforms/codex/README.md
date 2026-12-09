# Teamlib for Codex

The `teamlib` Codex plugin: Teamlib's connector, the `teamlib:librarian` skill, the commands `$teamlib:setup`,
`$teamlib:search`, `$teamlib:status`, `$teamlib:help`, `$teamlib:pause` and `$teamlib:resume`, a note at session
start and a checkpoint every 15 messages. Capture is the separate `teamlib-capture` plugin in
`platforms/codex-capture`. Install, trust and update: [INSTALL.md](../../INSTALL.md#codex).

Built from `shared/` by `pnpm build`: `.mcp.json`, `skills/` and `hooks/` are generated; the manifest
(`.codex-plugin/plugin.json`), this README and the CHANGELOG are written by hand. The hook-free variant for the
public plugin directory is generated into `platforms/codex-directory` from this manifest and the same skills.
