# Teamlib for Claude

The Claude plugin `teamlib`, for Claude Code, Cowork and claude.ai chat. It connects Claude to Teamlib, your team's
shared library of decisions, rules, preferences and how-tos, and adds the `teamlib:setup` skill to sign in and check
the connection. The `librarian` skill and the hooks come in a later version.

## Install

```text
/plugin install teamlib --marketplace Teamlib-AI/teamlib-mcp
```

The repo is private for now, so Claude Code clones it with your own git credentials: sign in with `gh auth login`
once. Then make any Teamlib tool call, or run `/mcp` and authenticate the `teamlib` server, and sign in in the
browser. Ask Claude "how do I connect Teamlib?" to run the setup skill.

Updates: Claude Code keeps the installed version until this plugin's version changes. Turn on auto-update for the
`teamlib` marketplace in `/plugin` to get new versions without running `/plugin update`.

## What it contains

| Part | What it does |
| --- | --- |
| MCP server `teamlib` | Remote, type http, `https://api.teamlib.ai/mcp`. Sign-in is OAuth through the server: no token, key or header in the plugin. Its tools appear as `mcp__plugin_teamlib_teamlib__<tool>`. |
| Skill `teamlib:setup` | Connect, sign in, check the connection with `list_libraries`, fix common failures. |

## What it sends where

Only Teamlib tool calls reach Teamlib, at `api.teamlib.ai`: the entry being filed, or the library or entry being
asked for. The plugin has no hooks and runs nothing on your machine.

## Switch it off

`/plugin`, then disable or uninstall `teamlib`. To keep the plugin but stop the connection, disable the `teamlib`
server in `/mcp`.

## For maintainers

Everything except `.claude-plugin/plugin.json`, this README and `CHANGELOG.md` is generated from `shared/` by
`pnpm build`; never edit it here ([build/README.md](../../build/README.md)). The version lives only in
`.claude-plugin/plugin.json`.
