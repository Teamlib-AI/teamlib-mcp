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
your default Teamlib organization, the capture organization (make another organization your default in the Teamlib
web app and capture follows from your next new session). **Every member of that organization can read them**,
search them and see that they are yours. The working folder's path is sent too, so the project can be named, and
only the last folder name is kept. Tool calls and their output, thinking, the agent's in-between text, sub-agents
and attachments are not sent. Teamlib keeps turns as long as the organization's plan says: 12 months on paid plans,
6 months on the free plan. Owners and admins of an organization can switch capture off for the whole organization. Everything else Teamlib receives is what the agent's own Teamlib tool calls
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
   names your default organization, where your sessions go, and how to change it, tells you what capture sends,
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

The Teamlib plugins come from this repo's own Codex marketplace: `teamlib` (connector, librarian skill, commands,
session-start note and checkpoints) and `teamlib-capture` (capture). Codex has no plugin dependencies, so the line
adds both, then signs you in right away.

1. **Install and sign in**, in a terminal:

   ```bash
   codex plugin marketplace add Teamlib-AI/teamlib-mcp && codex plugin add teamlib@teamlib && codex plugin add teamlib-capture@teamlib && codex mcp login teamlib
   ```

   Sign in in the browser with the account your team invited.

2. **Set up**: start `codex` and type `$teamlib:setup`. It checks the sign-in by naming you, names your default
   organization, where your sessions go, says what capture sends and who can read it, and offers the global instructions block.
3. **Trust the hooks once**: Codex runs a plugin's hooks only after you trust them. Open `/hooks` (in the desktop
   app: Settings, Hooks) and trust the Teamlib hooks: the session-start note, the checkpoint and the session end of
   `teamlib`, and the two capture hooks of `teamlib-capture`. Capture and checkpoints start in the next session. Say
   no to capture in setup and it turns `teamlib-capture` off instead.

**Compared with Claude Code:** the checkpoint interval is fixed at 15 messages (switch checkpoints off by disabling
the Teamlib Stop hook in `/hooks`); a pause takes effect in the next session; Codex asks you to trust the hooks again
whenever an update changes one.

**Pause**: `$teamlib:pause` turns `teamlib-capture` off in `~/.codex/config.toml` and pauses capture on Teamlib's
server. Capture stops fully once you start a new Codex session; until then this session's hooks may still send a
message or an answer, and Teamlib discards what arrives. `$teamlib:resume` turns it back on.

**Updates** are manual for plugins from a repo marketplace:

```bash
codex plugin marketplace upgrade teamlib && codex plugin add teamlib@teamlib && codex plugin add teamlib-capture@teamlib
```

Then trust any changed hook in `/hooks` and start a new session.

**Remove**: `codex plugin remove teamlib@teamlib && codex plugin remove teamlib-capture@teamlib`, then
`codex plugin marketplace remove teamlib`.

**The plugin directory**: a version without capture, checkpoints or hooks is built for the public plugin directory,
which takes no plugin with hooks; once listed, install it there and sign in when asked.

## ChatGPT

Only a workspace admin (Business, Enterprise or Edu) can add a custom MCP server, and nothing is captured.

1. **The admin** adds a custom connector with the URL `https://api.teamlib.ai/mcp` and OAuth sign-in, and makes it
   available to the workspace.
2. **Each member** connects it and signs in with their Teamlib account.
3. **Check**: ask "Which Teamlib organizations can I reach?".

**Updates** arrive by themselves. **Remove**: disconnect it; the admin removes it for everyone.

## Other agents

Any agent that speaks MCP can use Teamlib. Paste this line into the agent and it does the rest, step by step:

```text
Set up Teamlib: follow https://github.com/Teamlib-AI/teamlib-mcp/blob/main/platforms/generic/SETUP.md end to end.
```

[`platforms/generic/SETUP.md`](platforms/generic/SETUP.md) has the agent add the server `https://api.teamlib.ai/mcp`
with OAuth sign-in (never a token or header), install the skills from `platforms/generic/skills` (plain tool names),
set up capture only if the agent's tool has hooks that call an MCP tool and only after saying what capture sends,
offer the global instructions block, and finish with a sign-in check that names you.

**Updates**: the tools update with the server; follow the file again to refresh the skills. **Remove**: delete the
server, the skills, any capture hooks and the block between the `teamlib:start` and `teamlib:end` markers.
