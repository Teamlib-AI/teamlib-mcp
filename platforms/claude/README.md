# Teamlib for Claude (not built yet)

This folder will hold the Claude plugin `teamlib` for Claude Code, Cowork and claude.ai chat: the remote MCP
server `teamlib` at `https://api.teamlib.ai/mcp` (OAuth, no headers), the `setup` skill and later the
`librarian` skill and hooks, all generated from `shared/`. The repo's root `.claude-plugin/marketplace.json`
lists it as `teamlib@teamlib`.

Nothing is built yet. What it must do is written down as failing tests in `build/test/`
([TESTING.md](../../build/test/TESTING.md)); the design is the [TMLIB-80 plan](https://github.com/Teamlib-AI/teamlib/pull/44).
