---
name: setup
description: Connect Teamlib and check that it works. Use when the member asks how to connect, sign in to or set up Teamlib, when Teamlib's tools are missing or keep asking for sign-in, when a Teamlib call fails with 401, "not connected" or a timeout, or when the member asks which organizations and libraries they can reach.
---

<!-- Generated from shared/skills/setup/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Set up Teamlib

Teamlib keeps your team's decisions, rules, preferences and how-tos as entries in shared libraries, so every member's agent can find them and file new ones. This skill connects the agent to Teamlib, signs the member in, checks the connection and
fixes the common failures. Nothing is installed on the machine: Teamlib is a remote MCP server at
`https://api.teamlib.ai/mcp`.

Teamlib receives only what a tool call sends: the entry being filed, or the library or entry being asked for. Sign-in is OAuth through the server; the plugin holds no token, key or header.

## 1. Look before changing anything

- Check whether the seven Teamlib tools are available: `list_libraries`, `list_entries`, `read_entry`,
  `write_entry`, `search_catalog`, `archive_entry` and `create_library`. In Claude their full names are `mcp__plugin_teamlib_teamlib__list_libraries` and so on.
- Tools can be deferred until they are needed. Search for them by name before deciding they are missing.
- If the tools are there, go to step 3. Never reinstall or reconfigure a connection that already works.

## 2. Connect and sign in

**Claude Code and Cowork.** The plugin already declares the server, so there is nothing to add by hand.

1. Run `/mcp`, pick the `teamlib` server and authenticate, or make any Teamlib tool call: the server
   answers that sign-in is needed, and Claude opens the browser.
2. The member signs in in the browser. Claude keeps the sign-in; the plugin holds no token.
3. Back in the session, `/mcp` shows the server as connected.

**claude.ai chat.** Chat gets the connector and the skills from the plugin: the member opens the plugin's Connectors
tab, connects Teamlib and signs in.

Never add an `Authorization` header, a token or a key to any MCP configuration, and never ask the member to paste
one into the chat. Teamlib signs members in with OAuth through the server; a header would switch that off.

## 3. Check the connection

Call `list_libraries`. Its answer is a JSON object: `ownOrgId`, the member's own organization, and `libraries`,
every library of the organizations the member belongs to, each with its `orgId`, and `isDefault` marking each
organization's default library. Archived libraries are left out. A member can belong to several organizations, such
as their own and their team's; Teamlib keeps them apart, and a member only sees libraries of organizations they belong
to. Every member has a private library, the default library of `ownOrgId`, that only they can read. New entries go
there unless the member names a team library.

A working connection is a `list_libraries` answer. Installing the plugin alone does not prove that Teamlib is
connected.

## 4. Fix common failures

- **Sign-in again and again, or 401 after signing in:** the sign-in has expired or was refused. Sign in again as in
  step 2. If it keeps failing, the member checks that they use the account their team invited.
- **Timeouts or "not connected":** the machine cannot reach `api.teamlib.ai`. A proxy, VPN, firewall or sandbox
  network allowlist must let it through. Retry once the network is fixed; never switch to another address.
- **Unknown tool for an older tool name:** the agent is also connected to Teamlib's old address. Keep only this
  connection and remove the old one.
- **No libraries in the answer:** the member's first Teamlib call creates their own organization and private
  library; call `list_libraries` again. To see a team's libraries, an admin of that organization adds the member to it.
- **A call refused as invalid:** Teamlib refuses fields a tool does not list and ids that are not UUIDs. Use only
  the fields in the tool's schema, with ids from `list_libraries`, `list_entries` or `search_catalog`.
- **Two memories:** another memory connector next to Teamlib gives the agent two places to look. The member decides
  which one keeps the team's entries.

In Claude:

- **Tools missing after install:** check that the plugin is enabled in `/plugin`, then run `/reload-plugins` or
  start a new session.
- **The browser did not open:** run `/mcp`, pick the `teamlib` server and open the sign-in link it
  shows.
- **Stuck on an old sign-in:** in `/mcp`, clear the authentication of the `teamlib` server and sign in
  again.

## 5. Report readiness

Tell the member in a few lines: whether Teamlib is connected, which organizations and libraries they can reach, which
library is the default, and anything still to fix. Never print a token, a cookie or a sign-in link that carries one.
