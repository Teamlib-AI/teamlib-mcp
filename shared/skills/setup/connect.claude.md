**Claude Code and Cowork.** The plugin already declares the server, so there is nothing to add by hand.

1. Run `/mcp`, pick the `{{connector.server}}` server and authenticate, or make any Teamlib tool call: the server
   answers that sign-in is needed, and Claude opens the browser.
2. The member signs in in the browser. Claude keeps the sign-in; the plugin holds no token.
3. Back in the session, `/mcp` shows the server as connected.

**claude.ai chat.** Chat gets the connector and the skills from the plugin: the member opens the plugin's Connectors
tab, connects {{connector.displayName}} and signs in.
