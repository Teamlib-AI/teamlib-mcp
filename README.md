# Teamlib MCP: agent plugins and marketplace

One install on the agent platform a team member uses gives them Teamlib there: the connector to
`https://api.teamlib.ai/mcp`, the librarian's rules for when to file an entry and when to search the catalog,
the skills and, where the platform has them, the hooks. This repo holds that package for every platform (Claude
first; Codex, Cursor, ChatGPT and Gemini later), all built from the same shared texts in `shared/`.

## Install

| Platform | Status | How |
| --- | --- | --- |
| Claude (Code, Cowork, claude.ai chat) | Built, not released | `/plugin install teamlib --marketplace Teamlib-AI/teamlib-mcp`, then sign in ([platforms/claude](platforms/claude/README.md)) |
| Codex, Cursor, ChatGPT, Gemini | Not built | Each gets its own plan first |

The Claude plugin's connector and `setup` skill are built; the `librarian` skill, the hooks and the evals come in
phase 2. The design is in the plan,
[Teamlib agent plugins and marketplace (TMLIB-80): plan](https://github.com/Teamlib-AI/teamlib/pull/44), in the
Teamlib-AI/teamlib repo. Work follows that repo's process: plan, expected behaviour as failing tests, review, then
the solution, all as draft PRs.

**This repo is private for now.** It goes public only after the plugin is built, evaluated and reviewed, with a
licence chosen then. It never holds secrets.
