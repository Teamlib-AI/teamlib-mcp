# Shared sources

Every platform package is built from what lives here, so wording is written once. Edited by hand, except the tool
list, which `pnpm tools:sync` mirrors from Teamlib-AI/teamlib main: the API surface plan's canonical tool names and
the live MCP server's own tool list. After a change, run `pnpm build` and commit the platform files it writes ([build/README.md](../build/README.md)).

| Part | Holds | Status |
| --- | --- | --- |
| `connector.json` | server name `teamlib`, URL `https://api.teamlib.ai/mcp`, display name, description, privacy line | written |
| `skills/setup/` | the `setup` skill: connect, sign in, check, fix common failures; `*.claude.md` fragments hold Claude-only wording | written |
| `tools.json` | the mirrored canonical tool list: name, phase, when-to-call sentence; for live tools also the server's title, description, schemas and annotations, and the server's instructions; never edited by hand | mirrored |
| protocol, `skills/librarian/` | the librarian protocol and skill: search the catalog before answering about past work, file decisions and rules as entries when they happen, update instead of duplicating, private library by default, never archive without being asked | phase 2 |
| hook texts | session context and the "worth filing" nudge, for platforms that run hooks | phase 2 |

Design: [TMLIB-80 plan, section 2](https://github.com/Teamlib-AI/teamlib/pull/44).
