---
name: setup
description: Set up Teamlib, or check that it still works. Use when the member asks how to connect, sign in to or set up Teamlib, turn capture on, or which organizations they can reach; when Teamlib's tools are missing or keep asking for sign-in; or when a Teamlib call fails with 401, "not connected" or a timeout.
---

<!-- Generated from shared/skills/setup/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Set up Teamlib

Teamlib keeps your team's decisions, rules, preferences and how-tos as entries in shared libraries, so every member's agent can find them and file new ones. This skill signs the member in, checks the sign-in, names the organization their sessions
go to, says what capture sends (it is on from the install), and offers two small extras. Teamlib itself is a remote MCP
server at `https://api.teamlib.ai/mcp`.

**Safe to run again.** Every step first looks at what is already there and changes only what is missing. Never
reinstall, reconfigure or ask again about something that already works or was already answered.

Call a Teamlib tool named here directly when it is in your tool list. Teamlib keeps the rest hidden (it lists only its everyday tools, such as `search`, `read_entry` and `write_entry`): run a hidden one through `run_tool` with its `name` and `arguments`, and ask `find_tools` in plain words for its inputs or for a tool not named here. If neither the tool nor `run_tool` is in your tool list, Teamlib does not offer it yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

Teamlib receives only what is sent to it: the tool calls the agent makes, such as the entry being filed or the search being run, and, while capture is on, each message the member sends and the agent's final answer. Sign-in is OAuth through the server; nothing on the machine holds a Teamlib token, key or header.

## 1. Look before changing anything

- Check whether the Teamlib tools are available, such as `search` and `write_entry`.
  In Codex their full names are `mcp__teamlib__list_libraries` and so on; tool search finds them.
- Tools can be deferred until they are needed. Search for them by name before deciding they are missing.
- If they are there, go to step 3.

## 2. Connect and sign in

**Codex.** The plugin already declares the server, so there is nothing to add by hand. Sign in right after the
install, in a terminal:

1. Run `codex mcp login teamlib` and sign in in the browser with the account the team invited.
2. Codex keeps the sign-in; the plugin holds no token. `codex mcp list` shows `teamlib` as signed in.

Never add an `Authorization` header, a token or a key to any MCP configuration, and never ask the member to paste
one into the chat. Teamlib signs members in with OAuth through the server; a header would switch that off.

## 3. Check the sign-in with a real read

A working connection is an answer from Teamlib, not an installed plugin.

1. Call `list_organizations`: the member's organizations, their role in each and which one is their default.
2. For one of them, call `list_members` with its `orgId`; the member is the one with `isSelf` true, which gives their
   name.
3. Tell the member in one line: "Signed in to Teamlib as <name>, member of <organizations>."

If either call fails, go to step 8.

## 4. The capture organization

Captured sessions go to the member's default organization, the same on every machine; it is the capture
organization. Nothing here picks another one.

1. Run `read_capture_status` through `run_tool`. Note whether capture is paused there (step 5 needs it) and
   whether `captureOn` is false. If `run_tool` is not in your tool list, this part is not available yet: tell
   the member that Teamlib cannot show capture's state on its server from the agent yet, take capture as not
   paused, and go on.
2. From step 3's `list_organizations`, name the default organization (`defaultOrgId`) with its kind (private or
   team): "Your sessions go to <default organization>, your default organization."
3. With more than one organization, say how to change it: the member makes another organization their default in
   the Teamlib web app; capture follows from their next new session. There is no tool for it in the agent yet.
4. If `captureOn` is false, owners or admins of that organization switched capture off for all of it: say so, and
   that nothing is kept there until they switch it back on or the member makes another organization their
   default.

## 5. Capture: say what it sends

Capture is on from the install: there is nothing to switch on and nothing to ask. Tell the member plainly, in your
own short words:

> Capture is on: each message you send and the agent's final answer go to Teamlib word for word, into
> <capture organization>. Every member of <capture organization> can read them, search them and see that they
> are yours. The working folder's path is sent too, so the project can be named, and only the last folder name is
> kept. Tool calls and their output, thinking, the agent's in-between text, sub-agents and attachments are not
> sent. Owners and admins of <capture organization> can switch capture off for the whole organization. You can
> pause it at any time with $teamlib:pause and resume it with $teamlib:resume, see its state with
> $teamlib:status, or remove capture with `codex plugin remove teamlib-capture@teamlib`.

Then check that capture is in place:

1. Read `~/.codex/config.toml` and find `[plugins."teamlib-capture@teamlib"]`.
   - Missing: run `codex plugin add teamlib-capture@teamlib`.
   - `enabled = false`, and step 4's `read_capture_status` said paused: the member paused it. Leave it paused and
     mention $teamlib:resume.
   - `enabled = false` otherwise: set it to `enabled = true`, keeping everything else as it is.
2. Codex runs a plugin's hooks only once the member trusts them: ask them to trust the Teamlib hooks once in
   `/hooks` (desktop app: Settings, Hooks). Capture starts in the next session.

## 6. Offer the global instructions block

Some members want every session, including ones in other folders, to know Teamlib is there. Offer this block, show
it word for word first, and write it only on a yes:

```markdown
<!-- teamlib:start -->
## Teamlib
Teamlib is my team's shared memory. Before answering about past work, decisions, rules, people or projects,
search it; file decisions and rules there as entries (the teamlib:librarian skill has the rules).
<!-- teamlib:end -->
```

- Write it only on their yes, at the end of `~/.codex/AGENTS.md`, keeping everything else in that file as it is.
- If the file already holds `<!-- teamlib:start -->`, it was added before: leave it and do not offer it again.
- To remove it later, delete the lines from `<!-- teamlib:start -->` to `<!-- teamlib:end -->`.

## 7. Updates

Codex does not update plugins from this marketplace by itself. Show the member the manual update, run in a
terminal:

`codex plugin marketplace upgrade teamlib && codex plugin add teamlib@teamlib && codex plugin add teamlib-capture@teamlib`

Then they trust the changed hooks again in `/hooks` and start a new session.

## 8. Fix common failures

- **Sign-in again and again, or 401 after signing in:** the sign-in has expired or was refused. Sign in again as in
  step 2. If it keeps failing, the member checks that they use the account their team invited.
- **Timeouts or "not connected":** the machine cannot reach `api.teamlib.ai`. A proxy, VPN, firewall or sandbox
  network allowlist must let it through. Retry once the network is fixed; never switch to another address.
- **Unknown tool for an older tool name:** the agent is also connected to Teamlib's old address. Keep only this
  connection and remove the old one.
- **No organizations in the answer:** the member's first Teamlib call creates their own organization; call
  `list_organizations` again. To join a team's organization, an admin of it adds the member.
- **A call refused as invalid:** Teamlib refuses fields a tool does not list and ids that are not UUIDs. Use only
  the fields in the tool's schema, with ids Teamlib returned.
- **Two memories:** another memory tool next to Teamlib gives the agent two places to look. The member decides
  which one keeps the team's entries.

In Codex:

- **Tools missing after install:** check `codex plugin list`, then start a new session.
- **Sign-in again and again:** run `codex mcp logout teamlib`, then `codex mcp login teamlib`.
- **Hooks that never run:** Codex runs a plugin hook only after the member trusts it in `/hooks` (Settings, Hooks
  in the desktop app), and again after an update changes it.

## 9. Report

Tell the member in a few lines: signed in as whom, the capture organization, whether capture is on, whether the
global block and auto-update are on, and anything still to fix. Never print a token, a cookie or a sign-in link that
carries one.
