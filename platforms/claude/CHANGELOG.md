# Changelog: Teamlib for Claude

Claude versions only, in the words members see. Released as `claude-vX.Y.Z` tags.

## 0.2.0 (not released)

- A short note at the start of every session and after compaction: the agent learns where Teamlib's rules are and
  this session's id; you see whether checkpoints are on.
- Checkpoints, on by default: every 15 of your messages the agent writes a note of the session and its decisions to
  Teamlib. Switch off or change the interval in `/config`.
- Needs Claude Code 2.1.118 or later. MIT licence.

## 0.1.0 (not released)

- Connects Claude to Teamlib at `https://api.teamlib.ai/mcp`, with sign-in through the server.
- Adds the `teamlib:setup` skill: connect, sign in, check the connection, fix common failures.
