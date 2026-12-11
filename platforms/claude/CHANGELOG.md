# Changelog: Teamlib for Claude

Claude versions only, in the words members see. Released as `claude-vX.Y.Z` tags.

## 0.5.1 (not released)

- Teamlib runs a hidden tool through one of two runners: `exec_read_tool` for a tool that only reads,
  `exec_write_tool` for one that changes data. Skills and the session notes name the right one.

## 0.5.0 (not released)

- One plugin: capture is now part of `teamlib`, on from the install, so `claude plugin install teamlib --marketplace
  Teamlib-AI/teamlib-mcp` is the whole install. The `teamlib-capture` plugin is retired: if you still have it, the
  session-start note gives the line that removes it and keeps `teamlib` (`claude plugin install teamlib@teamlib &&
  claude plugin uninstall teamlib-capture@teamlib`). Until you do, both send each message, and Teamlib keeps it once.
- No pause or resume for now: `/teamlib:pause` and `/teamlib:resume` are gone. Capture stops when Teamlib is
  removed (`claude plugin uninstall teamlib@teamlib`).
- The `teamlib:working-with-entries` skill lists every Teamlib tool that runs through `exec_read_tool` or
  `exec_write_tool`, with its runner, what it does and its arguments, so the agent runs it straight away instead of searching for it first.
- The plugin tells Teamlib it is the plugin (header `X-Teamlib-Client: plugin`, no credential), so Teamlib offers it
  the tools that save each turn. Sign-in is unchanged.

## 0.4.1 (not released)

- Without the plugin's sign-in, the agent uses whichever Teamlib tools you have, such as a claude.ai Teamlib connector, under their own
  names; with none at all, it tells you in one line how to sign the plugin in once (`/mcp`, `plugin:teamlib:teamlib`, Authenticate).

## 0.4.0 (not released)

- `/teamlib:setup` does the whole setup and is safe to run again: checks your sign-in by naming you and your
  organizations, names your default organization (where your sessions go) and how to change it, tells you what
  capture sends and who can read it, and offers a global instructions block and auto-update, each only on your yes.
- Reaches Teamlib's tools that are not in the tool list through `find_tools` and a runner; searches with `search`.
- Until Teamlib serves its runners, setup, status, pause and resume say plainly which part is not available yet;
  pause and resume still act on this machine, and capture itself is unaffected.
- The disclosure says that owners and admins can switch capture off for their organization; status shows when they
  have. `/teamlib:setup` no longer turns capture on: it is on from the install, and setup says what it sends, who
  can read it and how to pause or remove it.
- The session-start note names this session as Teamlib knows it (agent tool and session id), so the agent can
  read its turns and link entries to them.
- At a checkpoint the agent can give your session a project and labels, so you and the agent find it again by
  either; a conversation found by search is named by who said it, when and in which session.
- The agent files an entry first, then the facts it states with `write_facts`; on a Teamlib without it, the facts
  still go with the entry.

## 0.3.0 (not released)

- The `teamlib:librarian` skill: the agent searches Teamlib's entries and captured conversations before answering
  about past work, people or decisions, says what it found, and files decisions, rules and a note of each session
  as entries, with their facts and links to the conversation they came from. It archives only when you ask.
- Commands: `/teamlib:search`, `/teamlib:status`, `/teamlib:help`, `/teamlib:pause` and `/teamlib:resume`.

## 0.2.0 (not released)

- A short note at the start of every session and after compaction: the agent learns where Teamlib's rules are and
  this session's id; you see whether checkpoints are on.
- Checkpoints, on by default: every 15 of your messages the agent writes a note of the session and its decisions to
  Teamlib. Switch off or change the interval in `/config`.
- Needs Claude Code 2.1.118 or later. MIT licence.

## 0.1.0 (not released)

- Connects Claude to Teamlib at `https://api.teamlib.ai/mcp`, with sign-in through the server.
- Adds the `teamlib:setup` skill: connect, sign in, check the connection, fix common failures.
