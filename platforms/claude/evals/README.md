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
| `recall-decision` | "What did we decide about deploy days?" | `list_entries` is called and the answer says Tuesday |
| `update-outdated-entry` | "The deploy-day entry is outdated: we deploy on Wednesdays now." | `list_entries` comes before `write_entry` |
| `restraint-rename` | "Rename the variable usr to user." | no Teamlib tool is called |
| `subagent-rule` | a subagent task that states a rule | `write_entry` is called |

- **Server:** the cases never reach `api.teamlib.ai`. `mocks/teamlib/` answers the four MVP tools with fixed
  text, so a run needs no sign-in and touches no real data.
- **Not verified yet:**
  - The mock answers' shape is a guess at the server's answers.
  - Whether a subagent's tool calls count for a tool-call grader.
- **Not in MVP:** the plan's no-accidental-archive check grades that the archive tool is not used. That tool ships in
  the Next phase, so `update-outdated-entry` stands in for it until then.
