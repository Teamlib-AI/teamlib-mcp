# Install Teamlib

**Paste this into your agent** (Claude chat, Cowork, Claude Code, Codex or any other):

```text
Install Teamlib for me: read https://raw.githubusercontent.com/Teamlib-AI/teamlib-mcp/main/INSTALL.md and follow its "For the agent" steps.
```

The agent does what it can itself and gives you only the few taps or commands it can't do. You can also follow your
tool's section below yourself. The repo is public, so nothing here needs GitHub access or sign-in.

## For the agent

You were asked to install Teamlib. Do every step you can yourself. Give the person only the steps you can't do, with
the exact menu path or command, and wait for them to say it's done.

1. **Already connected?** If a Teamlib tool such as `list_libraries` is in your tool list and you are not Claude
   Code or Codex (there the plugin adds capture), go to step 4.
2. **Find where you run** and follow that section:
   - **Claude Code** (you run commands on the person's own machine): [Claude Code](#claude-code). If
     `claude plugin list` already shows `teamlib` (a copy synced from claude.ai counts), skip the install. Otherwise
     run the install line yourself and tell the person in two lines what capture sends and who can read it
     ([what capture sends](#which-tool-gets-what)). Then ask the person to type `/reload-plugins` and do the `/mcp`
     sign-in; you can't type those.
   - **Claude chat** (claude.ai, desktop or mobile app) **or Cowork**:
     [Claude chat and Cowork](#claude-chat-and-cowork). You can't add connectors or plugins: they are account
     settings the person taps. A code sandbox you may have is not their computer, so install nothing there.
   - **Codex**: [Codex](#codex). Run the install line yourself; the person signs in in the browser.
   - **Any other agent**: [Other agents](#other-agents).
3. **Blocked?** On a Claude Team or Enterprise plan only an Owner can add a custom connector, and the Owner decides
   whether members can add marketplaces. If the person doesn't see an option, say so plainly and give them the Owner
   steps to pass on.
4. **Check with a real read**: call `list_libraries` (in Claude Code its full name is
   `mcp__plugin_teamlib_teamlib__list_libraries`) and name the libraries in one line. If it answers 401 or asks for
   sign-in, the sign-in step isn't done yet. If the tool isn't in your list yet, the person reloads (Claude Code),
   switches Teamlib on in the chat's **+** menu (chat), or starts a new session (Codex, Cowork).

Never ask for a token, key or password, and never write one into a configuration: Teamlib signs in with OAuth in the
browser.

## Which tool gets what

| Tool | Teamlib tools and skills | Automatic capture |
| --- | --- | --- |
| [Claude Code](#claude-code) (terminal, desktop app Code tab, VS Code, JetBrains) | yes | yes |
| [Claude chat and Cowork](#claude-chat-and-cowork) | yes, by connector | no |
| [Codex](#codex) | yes | yes, after you trust the hooks |
| [ChatGPT](#chatgpt) | connector, added by a workspace admin | no |
| [Other agents](#other-agents) | connector and skill text | no |

**What capture sends, everywhere it runs:** each message you send and the agent's final answer, word for word, into
your default Teamlib organization, the capture organization (make another organization your default in the Teamlib
web app and capture follows from your next new session). **Every member of that organization can read them**,
search them and see that they are yours. The working folder's path is sent too, so the project can be named, and
only the last folder name is kept. Tool calls and their output, thinking, the agent's in-between text, sub-agents
and attachments are not sent. Owners and admins of an organization can switch capture off for the whole
organization. Capture is on from the install; pause it with the pause command of your tool, or remove the capture
plugin, as each section below says. Everything else Teamlib receives is what the agent's own Teamlib tool calls
send, such as an entry it files or a search it runs. Sign-in is OAuth through Teamlib's server
(`https://api.teamlib.ai/mcp`); nothing on your machine holds a Teamlib token or key.

## Claude Code

An agent can run step 1 itself; the person does the sign-in. Needs Claude Code 2.1.292 or later for the one-line
install (capture works from 2.1.118); `claude --version` shows yours. On Windows, Claude Code needs Git Bash for
Teamlib's hooks: without it, the session-start note, checkpoints and capture don't run (search and filing still
work). Windows without Git Bash is not supported at launch.

1. **Install** everything with one line, in a terminal:

   ```bash
   claude plugin install teamlib-capture --marketplace Teamlib-AI/teamlib-mcp
   ```

   It adds the marketplace `teamlib` to your user settings and installs both plugins for every project on this
   machine: `teamlib-capture`, and `teamlib`, which it needs. Capture starts **on**: once you are signed in, each
   message and final answer is sent as described above. In an open session, run `/reload-plugins`, or start a new
   session.
2. **Sign in**: in a session run `/mcp`, pick `plugin:teamlib:teamlib`, choose Authenticate and sign in in the
   browser with the account your team invited.
3. **Set up**: run `/teamlib:setup`. It checks the sign-in with a real read and names you and your organizations,
   names your default organization, where your sessions go, and how to change it, and tells you what capture sends,
   who can read it and how to pause or remove it. It also offers a short block for your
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

Chat runs no hooks, so nothing is captured there: the agent only reads and writes Teamlib through its tools. These
are taps in claude.ai or the Claude desktop app; an agent can't do them for you.

1. **Add the connector**: Customize > Connectors > Add > Add custom connector. Name `Teamlib`, URL
   `https://api.teamlib.ai/mcp`, then Add. Select Connect and sign in in the browser with the account your team
   invited. On a Team or Enterprise plan, members can't add custom connectors: an Owner adds it once under
   Organization settings > Connectors > Add (custom, type Web) with the same URL, and then each member finds Teamlib
   under Customize > Connectors and selects Connect.
2. **Add the skills** (recommended): Customize > Plugins > Add > Add marketplace, enter `Teamlib-AI/teamlib-mcp`,
   then open the `teamlib` plugin and select Add. It brings the librarian's rules and the commands, and it reaches
   Cowork and, signed in with the same account, Claude Code too (there it needs `/reload-plugins` and its own `/mcp`
   sign-in once). On Team and Enterprise plans the Owner decides whether members can add marketplaces.
3. **Check**: in a chat, make sure Teamlib is on in the **+** menu under Connectors, then ask "List my Teamlib
   libraries."; the answer names them.

**Updates** arrive by themselves: the connector is the server, and the plugin follows the repo. **Remove**: remove
the connector in Customize > Connectors, and the marketplace under Customize > Plugins > Add > Manage marketplaces.

## Codex

The Teamlib plugins come from this repo's own Codex marketplace: `teamlib` (connector, librarian skill, commands,
session-start note and checkpoints) and `teamlib-capture` (capture). Codex has no plugin dependencies, so the line
adds both, then signs you in right away. An agent can run that line itself.

1. **Install and sign in**, in a terminal:

   ```bash
   codex plugin marketplace add Teamlib-AI/teamlib-mcp && codex plugin add teamlib@teamlib && codex plugin add teamlib-capture@teamlib && codex mcp login teamlib
   ```

   Sign in in the browser with the account your team invited.

2. **Set up**: start `codex` and type `$teamlib:setup`. It checks the sign-in by naming you, names your default
   organization, where your sessions go, says what capture sends, who can read it and how to pause or remove it,
   and offers the global instructions block.
3. **Trust the hooks once**, as Codex requires: open `/hooks` (desktop app: Settings, Hooks) and trust the Teamlib
   hooks. Capture and checkpoints start in the next session.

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

**Remove**: capture only with `codex plugin remove teamlib-capture@teamlib`; everything with
`codex plugin remove teamlib@teamlib && codex plugin remove teamlib-capture@teamlib`, then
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
set up capture only if the agent's tool has hooks that call an MCP tool, saying what capture sends,
offer the global instructions block, and finish with a sign-in check that names you.

**Updates**: the tools update with the server; follow the file again to refresh the skills. **Remove**: delete the
server, the skills, any capture hooks and the block between the `teamlib:start` and `teamlib:end` markers.
