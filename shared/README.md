# Shared sources (not written yet)

Every platform package is built from what lives here, so wording is written once. Edited by hand, except the tool
list, which a sync step mirrors from the API surface plan's canonical tool names.

| Part | Holds |
| --- | --- |
| protocol | the librarian protocol: search the catalog before answering about past work, file decisions and rules as entries when they happen, update instead of duplicating, private library by default, never archive without being asked |
| skills | `librarian` and `setup`, platform-neutral |
| connector | server URL `https://api.teamlib.ai/mcp`, display name, description, privacy line |
| tools | the mirrored canonical tool list: name, phase, when-to-call sentence; never edited by hand |
| hook texts | session context and the "worth filing" nudge, for platforms that run hooks |

Design: [TMLIB-80 plan, section 2](https://github.com/Teamlib-AI/teamlib/pull/44).
