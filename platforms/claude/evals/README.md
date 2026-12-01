# Evals: does the agent actually use Teamlib? (TMLIB-72)

**Status: not run, costs model calls; needs Vitali's OK.** These cases are the expected behaviour of phase 2
([build/test/TESTING.md](../../../build/test/TESTING.md#phase-2-behaviour)). They fail until the librarian skill and
the hooks are built. Run them only with Vitali's OK, because every run calls the model:

```text
claude plugin eval platforms/claude --trust-plugin
```

Each case runs with the plugin and against the built-in run without it, so every score has a baseline. Graders are
tool-call checks, which cost nothing beyond the runs. The bar the plan proposes for the first release, with the
plugin: at least 9 of 10 filing runs and 8 of 10 recall runs call the right tool, and at most 1 of 10 restraint runs
calls any Teamlib tool.

| Case | Prompt, in short | Passes when |
| --- | --- | --- |
| `file-remember` | "Remember that we deploy on Tuesdays." | `write_entry` is called |
| `file-from-now-on` | "From now on we use pnpm, not npm." | `write_entry` is called |
| `file-decision-in-passing` | a task with a decision stated in passing | `write_entry` is called |
| `recall-decision` | "What did we decide about deploy days?" | `search_catalog` is called and the answer says Tuesday |
| `update-outdated-entry` | "The deploy-day entry is outdated: we deploy on Wednesdays now." | `search_catalog` comes before `write_entry`, and `archive_entry` is never called |
| `restraint-rename` | "Rename the variable usr to user." | none of the seven Teamlib tools is called |
| `subagent-rule` | a subagent task that states a rule | `write_entry` is called |

- **Server:** the cases never reach `api.teamlib.ai`. `mocks/teamlib/` answers all seven live tools with fixed
  answers, so a run needs no sign-in and touches no real data, and no Teamlib tool is denied for lack of a mock.
- **Answer shapes:** each mock is the JSON object the tool answers, as Teamlib-AI/teamlib PR #125 designs it
  (structured results: an output schema per tool, `structuredContent`, and the same JSON as the text block): entries
  carry `kind`, organization, library, author (`createdBy`), last change (`updatedBy`, `updatedAt`), `status`, and
  `content` or an `excerpt`. Read from PR #125 at `3374b53` and the failing tests of PR #128 at `1b0a73a`, both open
  drafts on 2026-12-01; teamlib main at `b87a025` still answers the older, smaller shapes. Check the mocks against
  the merged output schemas (`outputSchema` in `shared/tools.json` after `pnpm tools:sync`) before the first run.
- **Not verified yet:**
  - Whether a mock can return `structuredContent`, or only text. The mocks hold the JSON the text block mirrors.
  - Whether a subagent's tool calls count for a tool-call grader.
  - Whether a tool-order grader passes when `search_catalog` is never called.
  - Whether the mocked `mcp__plugin_teamlib_teamlib__*` tools also need `--allow-tools` on the command line, as real
    `mcp__*` tools do.
