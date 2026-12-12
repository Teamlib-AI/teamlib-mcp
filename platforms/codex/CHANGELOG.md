# Changelog: Teamlib for Codex

Codex versions only, in the words members see. Released as `codex-vX.Y.Z` tags.

## 0.2.2 (not released)

- Plugin directory package only: its skills no longer talk about capture, checkpoints or hooks, which that package
  does not have. Setup and status say where new entries go instead.

## 0.2.1 (not released)

- Teamlib runs a hidden tool through one of two runners: `exec_read_tool` for a tool that only reads,
  `exec_write_tool` for one that changes data. Skills and the session notes name the right one.

## 0.2.0 (not released)

- One plugin: capture is now part of `teamlib`, on from the install once you trust its hooks in `/hooks`. The
  `teamlib-capture` plugin is retired: if you still have it, the session-start note gives the line that removes it
  (`codex plugin remove teamlib-capture@teamlib`). Until you do, both send each message, and Teamlib keeps it once.
- No pause or resume for now: `$teamlib:pause` and `$teamlib:resume` are gone. Capture stops when Teamlib is
  removed (`codex plugin remove teamlib@teamlib`).
- The `teamlib:working-with-entries` skill lists every Teamlib tool that runs through `exec_read_tool` or
  `exec_write_tool`, with its runner, what it does and its arguments, so the agent runs it straight away instead of searching for it first.
- The plugin tells Teamlib it is the plugin (header `X-Teamlib-Client: plugin`, no credential), so Teamlib offers it
  the tools that save each turn. Sign-in is unchanged.

## 0.1.1 (not released)

- Without the plugin's sign-in, the agent uses whichever Teamlib tools you have, such as another Teamlib server in Codex, under their own
  names; with none at all, it tells you in one line how to sign the plugin in once (`codex mcp login teamlib`).

## 0.1.0 (not released)

- Connects Codex to Teamlib at `https://api.teamlib.ai/mcp`; sign in with `codex mcp login teamlib`.
- The `teamlib:librarian` skill, the same as in Claude: search before answering about past work, file decisions,
  rules and session notes as entries.
- Commands `$teamlib:setup`, `$teamlib:search`, `$teamlib:status`, `$teamlib:help`, `$teamlib:pause` and
  `$teamlib:resume`.
- Reaches Teamlib's tools that are not in the tool list through `find_tools` and a runner; searches with `search`.
- Until Teamlib serves its runners, setup, status, pause and resume say plainly which part is not available yet;
  pause and resume still act on this machine, and capture itself is unaffected.
- A note at session start and a checkpoint every 15 of your messages, once you trust the hooks in `/hooks`.
- At a checkpoint the agent can give your session a project and labels, so you and the agent find it again by
  either; a conversation found by search is named by who said it, when and in which session.
- The agent files an entry first, then the facts it states with `write_facts`; on a Teamlib without it, the facts
  still go with the entry.
