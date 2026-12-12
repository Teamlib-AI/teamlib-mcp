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

1. Add the custom connector (remote MCP server) `https://api.teamlib.ai/mcp`; the user is asked to sign in. Custom
   connectors work on personal paid plans too, not only on business ones: never stop, or call the install blocked,
   over the user's plan.
2. If you can't add it yourself, give the user that URL and ask them to add it as a custom connector in this app. In
   the Claude app, give them this link, which opens Add custom connector already filled in:
   https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Teamlib&connectorUrl=https%3A%2F%2Fapi.teamlib.ai%2Fmcp
3. Teamlib works as soon as the user has signed in. Then install the skills yourself, one per folder in
   https://github.com/Teamlib-AI/teamlib-mcp/tree/main/platforms/generic/skills, with whatever this app offers: its
   own skill install or approval flow, or creating each skill from its files. Never ask the user to download or
   upload anything while this app gives you any way to do it. Only if it truly has none, the install is still done:
   tell the user Teamlib already works, and offer them the skills download
   https://github.com/Teamlib-AI/teamlib-mcp/releases/download/skills/teamlib-skills.zip, which holds one zip per
   skill to upload as is wherever this app adds skills.
4. Then tell the user, in one short message, that Teamlib gives the most value when it saves on its own, which this
   app does not do by itself, and that there are two ways to make it automatic. One: add this line to the app's
   custom instructions or memory (if this app lets you set those, offer to add it yourself and do so on their yes):

   ```text
   Use Teamlib as our shared memory: before answering about past work, decisions, rules or how we do things, search Teamlib; whenever we settle a decision, rule, fix or useful fact, save it to Teamlib without asking me.
   ```

   Two: the Teamlib browser extension, coming soon.
