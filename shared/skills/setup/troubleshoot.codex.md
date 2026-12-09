In Codex:

- **Tools missing after install:** check `codex plugin list`, then start a new session.
- **Sign-in again and again:** run `codex mcp logout teamlib`, then `codex mcp login teamlib`.
- **Hooks that never run:** Codex runs a plugin hook only after the member trusts it in `/hooks` (Settings, Hooks
  in the desktop app), and again after an update changes it.
