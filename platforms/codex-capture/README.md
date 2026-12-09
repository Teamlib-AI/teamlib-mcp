# Teamlib capture for Codex

The `teamlib-capture` Codex plugin: two MCP-tool hooks that send each message the member types (UserPromptSubmit)
and the agent's final answer (Stop) to Teamlib's `record_turn`, word for word, through the `teamlib` plugin's
sign-in, with Codex's own session and turn ids. Codex runs them only after the member trusts them in `/hooks`.
Turning the plugin off in `~/.codex/config.toml` pauses capture from the next session. The working folder's path
goes along as the project; Teamlib keeps only its last folder name. No model call, no key.

`hooks/` is generated from `shared/capture.json` by `pnpm build`; the manifest, this README and the CHANGELOG are
written by hand. Install: [INSTALL.md](../../INSTALL.md#codex).
