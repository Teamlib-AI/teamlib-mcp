# Install Teamlib

**The repo is private for now.** Every step that reads it (the Claude Code marketplace, the Codex marketplace, the
skill files) needs read access to `Teamlib-AI/teamlib-mcp` on GitHub, with your git credentials already on the
machine (for example after `gh auth login`). Ask the Teamlib team for access.

This file is the only place with install steps. A person or an agent can follow it from top to bottom: pick your
tool, run its steps in order, and check the result where it says so.

| Tool | Teamlib tools and skills | Automatic capture |
| --- | --- | --- |
| [Claude Code](#claude-code) (terminal, desktop app Code tab, VS Code, JetBrains) | yes | yes |
| [Claude chat and Cowork](#claude-chat-and-cowork) | yes, by connector | no |
| [Codex](#codex) | connector now, plugin coming | coming |
| [ChatGPT](#chatgpt) | connector, added by a workspace admin | no |
| [Other agents](#other-agents) | connector and skill text | no |

**What capture sends, everywhere it runs:** each message you send and the agent's final answer, word for word, into
one Teamlib organization of yours, the capture organization. **Every member of that organization can read them**,
search them and see that they are yours. Tool calls and their output, thinking, the agent's in-between text,
sub-agents and attachments are not sent. Everything else Teamlib receives is what the agent's own Teamlib tool calls
send, such as an entry it files or a search it runs. Sign-in is OAuth through Teamlib's server
(`https://api.teamlib.ai/mcp`); nothing on your machine holds a Teamlib token or key.

## Claude Code

Needs Claude Code 2.1.292 or later for the one-line install (capture works from 2.1.118); `claude --version` shows
yours. On Windows, Claude Code needs Git Bash for Teamlib's hooks: without it, the session-start note, checkpoints
and capture don't run (search and filing still work). Windows without Git Bash is not supported at launch.

1. **Install** everything with one line, in a terminal:

   ```bash
   claude plugin install teamlib-capture --marketplace Teamlib-AI/teamlib-mcp
   ```

   It adds the marketplace `teamlib` to your user settings and installs both plugins for every project on this
   machine: `teamlib-capture`, and `teamlib`, which it needs. Capture starts **off**: nothing is sent until setup
   has told you what it sends and turned it on. In an open session, run `/reload-plugins`, or start a new session.
2. **Sign in**: in a session run `/mcp`, pick `plugin:teamlib:teamlib`, choose Authenticate and sign in in the
   browser with the account your team invited.
3. **Set up**: run `/teamlib:setup`. It checks the sign-in with a real read and names you and your organizations,
   asks once which organization your sessions go to (only if you are in more than one), tells you what capture sends,
   then turns capture on (enables `teamlib-capture`) unless you say no. It also offers a short block for your
   global instructions (shown first, written only on your yes) and auto-update. Running it again changes nothing that
   already works. Run `/reload-plugins` once more when it asks.
4. **Check**: `/teamlib:status` shows the sign-in, the capture organization, capture on or paused, and checkpoints.

What you get:

- **Recall and filing** (plugin `teamlib`): the agent searches Teamlib before answering about past work, decisions,
  people or projects, and files decisions, rules and a note of each session as entries in your capture
  organization's default library.
- **Checkpoints**, on by default: every 15 of your messages the agent writes or updates a note of the session and its
  decisions. Switch off or change the number in `/config`, under Teamlib.
- **Capture** (plugin `teamlib-capture`): two hooks send each message and final answer as described above. A short
  line at the start of each session says capture is on.
- **Commands**: `/teamlib:setup`, `/teamlib:search <words>`, `/teamlib:status`, `/teamlib:help`, `/teamlib:pause`,
  `/teamlib:resume`.

**Updates.** Third-party marketplaces do not update by themselves. Turn auto-update on once (`/teamlib:setup` offers
it, or `/plugin`, Marketplaces tab, `teamlib`, auto-update on); new versions then arrive when a session starts and
load in the next one, or after `/reload-plugins`. Without auto-update, update by hand:

```bash
claude plugin marketplace update teamlib && claude plugin update teamlib@teamlib && claude plugin update teamlib-capture@teamlib
```

Changes to Teamlib's tools reach you at once, with no update: they live on the server.

**Pause capture.** `/teamlib:pause` disables `teamlib-capture` on this machine and pauses capture on Teamlib's
server. Capture stops fully once you type `/reload-plugins` or start a new session: a disabled plugin runs no hooks,
so from then on nothing leaves the machine. Until then the open session's hooks may still send a message or an
answer, and Teamlib discards what arrives, so nothing is kept; the same holds for your other machines. Disabling
the plugin by hand (`claude plugin disable teamlib-capture@teamlib`, or in `/plugin`) pauses only this machine.
`/teamlib:resume` turns both back on.

**Remove.**

- Capture only: `claude plugin uninstall teamlib-capture@teamlib`.
- Everything: `claude plugin uninstall teamlib-capture@teamlib && claude plugin uninstall teamlib@teamlib`, then
  `claude plugin marketplace remove teamlib`.
- If you accepted the global instructions block, delete the lines from `<!-- teamlib:start -->` to
  `<!-- teamlib:end -->` in `~/.claude/CLAUDE.md`.
- What was already captured or filed stays in Teamlib; ask an admin of the organization to delete it.

## Claude chat and Cowork

Hooks do not run here, so nothing is captured: the agent only reads and writes Teamlib through its tools.

1. **Add the connector**: in Claude, Settings, Connectors, Add custom connector. Name `Teamlib`, URL
   `https://api.teamlib.ai/mcp`. On a Team or Enterprise plan an Owner may have to add it for the organization first.
2. **Sign in**: choose Connect on the new connector and sign in in the browser.
3. **Check**: ask "Which Teamlib organizations can I reach?"; the answer names them.
4. **Optional skill**: to give the agent the librarian's rules, upload the `teamlib` plugin's skills: the files in
   `platforms/claude/skills/librarian/` and `platforms/claude/skills/search/` of this repo.

**Updates** arrive by themselves: the connector is the server. **Remove**: delete the connector in Settings,
Connectors.

## Codex

**Coming:** a Codex plugin with the skills and capture hooks, from its own marketplace in this repo (marketplace
add, install, sign-in right after, and a one-time trust of each hook). Until then, the connector alone works, with no
capture:

1. **Add the connector**, in a terminal:

   ```bash
   codex mcp add teamlib --url https://api.teamlib.ai/mcp
   ```

2. **Sign in** right after: `codex mcp login teamlib`, then sign in in the browser.
3. **Check**: start `codex` and ask "Which Teamlib organizations can I reach?".

**Updates** arrive by themselves: the connector is the server. **Remove**: `codex mcp remove teamlib`.

## ChatGPT

Only a workspace admin (Business, Enterprise or Edu) can add a custom MCP server, and nothing is captured.

1. **The admin** adds a custom connector with the URL `https://api.teamlib.ai/mcp` and OAuth sign-in, and makes it
   available to the workspace.
2. **Each member** connects it and signs in with their Teamlib account.
3. **Check**: ask "Which Teamlib organizations can I reach?".

**Updates** arrive by themselves. **Remove**: disconnect it; the admin removes it for everyone.

## Other agents

A generic entry point for every agent comes later. Until then, any agent that speaks MCP can use Teamlib, without
capture:

1. Add a remote MCP server named `teamlib` with the URL `https://api.teamlib.ai/mcp` (streamable HTTP) and OAuth
   sign-in, as your agent's documentation describes. Never put a token or `Authorization` header in its config.
2. Give it the librarian's rules: the text of `platforms/claude/skills/librarian/SKILL.md` in this repo, as a skill
   or in its instructions. Tool names there carry Claude's prefix only where Claude needs it; your agent uses the
   plain names, such as `search_catalog`.
3. Check by asking which Teamlib organizations you can reach.

**Updates**: the tools update with the server; refresh the copied text when this repo changes. **Remove**: delete the
server and the text.
