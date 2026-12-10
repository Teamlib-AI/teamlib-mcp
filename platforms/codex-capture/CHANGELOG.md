# Changelog: Teamlib capture for Codex

Released as `codex-capture-vX.Y.Z` tags.

## 0.1.0 (not released)

- Sends to Teamlib's `save_turn` each message you type and the agent's final answer to Teamlib, word for word, through the teamlib plugin's
  sign-in, once you trust its hooks in `/hooks`, with the working folder's path as the project (Teamlib keeps only its last
  folder name). On from the install, once the hooks are trusted; turn the plugin off to pause, or remove it
  with `codex plugin remove teamlib-capture@teamlib`.
