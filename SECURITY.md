# Security

**This repo never holds secrets:** no tokens, no keys, no `Authorization` headers, in no file a member installs or in
any other. Members sign in to Teamlib with OAuth through the MCP server at `https://api.teamlib.ai/mcp`; the sign-in
is kept by the agent, never by a plugin.

The secrets check (`build/src/secretsFind.ts`) runs with the tests on every PR. It fails when the marketplace file,
`shared/` or `platforms/` holds a token-shaped string, an Authorization header or a credential key such as `headers`
in a JSON file.

To report a problem, open a private security advisory on this repository, or tell the Teamlib team directly. Do not
open a public issue for it.
