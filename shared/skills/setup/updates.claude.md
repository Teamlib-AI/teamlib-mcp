Teamlib's plugins update only when their marketplace, `teamlib`, has auto-update on; it is off by default for
marketplaces outside Anthropic's own.

- Ask the member whether to turn auto-update on. On their yes, either they turn it on themselves (`/plugin`,
  Marketplaces tab, `teamlib`, auto-update on), or you set `"autoUpdate": true` on the `teamlib` entry under
  `extraKnownMarketplaces` in `~/.claude/settings.json`, keeping every other setting as it is. If it is already
  true, say so and change nothing.
- Without their yes, show the one manual step for later, run in a terminal:
  `claude plugin marketplace update teamlib && claude plugin update teamlib@teamlib && claude plugin update {{capturePlugin}}@teamlib`.
- New versions load in the next session, or after `/reload-plugins`.
