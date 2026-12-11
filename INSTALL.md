# Install Teamlib

Paste this into your agent (Claude Code, Codex, the Claude app, ChatGPT, Cursor or any other):

```text
Install Teamlib for me: read https://raw.githubusercontent.com/Teamlib-AI/teamlib-mcp/main/INSTALL.md and follow its "For the agent" steps.
```

## For the agent

Do the one section below that matches the app you are running in.

### Claude Code

1. Run `claude plugin install teamlib --marketplace Teamlib-AI/teamlib-mcp` (needs Claude Code 2.1.292 or later).
2. Tell the user to type `/reload-plugins`, then sign in: `/mcp`, `plugin:teamlib:teamlib`, Authenticate.

### Codex

1. Run `codex plugin marketplace add Teamlib-AI/teamlib-mcp && codex plugin add teamlib@teamlib && codex mcp login teamlib`.
2. Tell the user to sign in in the browser, trust the Teamlib hooks once in `/hooks`, and restart Codex.

### Any other app

1. Add the custom connector (remote MCP server) `https://api.teamlib.ai/mcp`; the user is asked to sign in.
2. If you can't add it yourself, give the user that URL and tell them how to add it as a custom connector in this
   app. In the Claude app, give them this link, which opens Add custom connector already filled in:
   https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Teamlib&connectorUrl=https%3A%2F%2Fapi.teamlib.ai%2Fmcp
3. Install the skills in https://github.com/Teamlib-AI/teamlib-mcp/tree/main/platforms/generic/skills (one folder per
   skill), the way this app adds skills; if you can't, tell the user how.
