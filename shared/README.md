# Shared sources

Every platform package is built from what lives here, so wording is written once. Edited by hand, except the tool
list, which `pnpm tools:sync` mirrors from Teamlib-AI/teamlib main: the API surface plan's canonical tool names and
the live MCP server's own tool list. After a change, run `pnpm build` and commit the platform files it writes ([build/README.md](../build/README.md)).

| Part | Holds | Status |
| --- | --- | --- |
| `connector.json` | server name `teamlib`, URL `https://api.teamlib.ai/mcp`, display name, description, privacy line | written |
| `capture.json` | the capture contract with Teamlib's server: the capture tool, its arguments per platform, the pause, status, turn and link tools | written, assumed until the server serves it |
| `skills/setup/` | the `setup` skill: sign in, check with a real read, capture organization, capture disclosure and install, global block, updates; `*.claude.md` fragments hold Claude-only wording | written |
| `skills/librarian/` | the librarian: recall over entries and turns, filing with facts and links to turns, checkpoints, archive only when asked | written |
| `skills/search`, `status`, `help`, `pause`, `resume` | the member's commands | written |
| `hooks/` | hook texts (`texts.json`) and the POSIX shell hook scripts: session-start note, checkpoint, session end | written |
| `toolList.json` | which tools Teamlib lists (the rest are hidden) and `find_tools` / `run_tool`, which reach the hidden ones; skills and hook texts say to use them | written, assumed until the server serves it (PR 273) |
| `tools.json` | the mirrored tool list: name, phase, when-to-call sentence; for served tools also the server's title, description, schemas and annotations, and the server's instructions; never edited by hand | mirrored |

Design: [TMLIB-80 plan, section 2](https://github.com/Teamlib-AI/teamlib/pull/44).
