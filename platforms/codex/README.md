# Teamlib for Codex

The `teamlib` Codex plugin: Teamlib's connector, the `teamlib:librarian` and `teamlib:working-with-entries` skills,
the commands `$teamlib:setup`, `$teamlib:search`, `$teamlib:status` and `$teamlib:help`, capture of each message and
final answer, a note at session start and a checkpoint every 15 messages. The hooks run once you trust them in
`/hooks`. Install: [INSTALL.md](../../INSTALL.md#codex). Remove: `codex plugin remove teamlib@teamlib`.

Built from `shared/` by `pnpm build`: `.mcp.json`, `skills/` and `hooks/` are generated; the manifest
(`.codex-plugin/plugin.json`), this README and the CHANGELOG are written by hand. The hook-free variant for the
public plugin directory is generated into `platforms/codex-directory` from this manifest and the same skills.
