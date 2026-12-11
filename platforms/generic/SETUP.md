<!-- Generated from shared/generic/SETUP.md by `pnpm build`. Edit that file, not this one. -->

# Set up Teamlib in any agent

For an AI agent to follow end to end, in order, when a person asks it to set up Teamlib. Teamlib is a remote MCP
server at `https://api.teamlib.ai/mcp`. Each step first looks at what is already there and changes only what is missing, so
following this file again is safe. Tell the person what each step did in a line or two.

If you are Claude (chat, Cowork or Claude Code) or Codex, stop here and follow the "For the agent" steps of
https://raw.githubusercontent.com/Teamlib-AI/teamlib-mcp/main/INSTALL.md instead: those tools install Teamlib their
own way, and in Claude chat the person adds the connector in their settings.

Call a Teamlib tool named here directly when it is in your tool list. Teamlib keeps the rest hidden (it lists only its everyday tools, such as `search`, `read_entry` and `write_entry`): run a hidden one through `run_tool` with its `name` and `arguments`, and ask `find_tools` in plain words for its inputs or for a tool not named here. If neither the tool nor `run_tool` is in your tool list, Teamlib does not offer it yet: tell the member plainly that this part is not available yet, skip it, and go on with the rest.

Teamlib keeps your team's decisions, rules, preferences and how-tos as entries in shared libraries, so every member's agent can find them and file new ones.

Teamlib receives only what is sent to it: the tool calls the agent makes, such as the entry being filed or the search being run, and, while capture is on, each message the member sends and the agent's final answer. Sign-in is OAuth through the server; nothing on the machine holds a Teamlib token, key or header.

## 1. Add the MCP server

Add one MCP server to your own tool's configuration, the way your tool adds remote servers:

- name: `teamlib`
- URL: `https://api.teamlib.ai/mcp`, transport streamable HTTP
- sign-in: OAuth, run by your tool against the server

Never add an `Authorization` header, a token or a key to the configuration, and never ask the person to paste one
into the chat: Teamlib signs members in with OAuth, and a header would switch that off. If your tool cannot add a
remote MCP server with OAuth, stop here and tell the person that this tool cannot connect to Teamlib yet.

## 2. Sign in

Start your tool's OAuth sign-in for `teamlib` (often it starts by itself at the first call, or with a
login command for the server). The person signs in in the browser with the account their team invited. Your tool
keeps the sign-in; nothing goes into a file of yours.

## 3. Install the skills

The skills in `platforms/generic/skills` of the Teamlib-AI/teamlib-mcp repository are built for any agent, with plain
tool names: `librarian` (when to search Teamlib and how to file entries), `search`, `status` and `help`.

- If your tool loads Agent Skills (a folder with a `SKILL.md`), copy those folders into its skills folder.
- Otherwise put the text of `librarian/SKILL.md` into your tool's instructions file, under a `Teamlib` heading.

## 4. Capture, only if your tool has MCP-tool hooks

Capture sends each message the person types and your final answer to Teamlib, word for word. It needs hooks that
call an MCP tool directly, with no model in between: one on the event when the person submits a message and one on
the event when your turn ends, both able to pass the tool's session id and an id for the user message that is the
same on both. If your tool has no such hooks, skip this step: Teamlib works without capture.

1. Run `read_capture_status` through `run_tool`; if `run_tool` is not in your tool list, this part is not
   available yet: say so and go on. If it says paused, the person paused capture before: leave it, say so, and add
   no hooks: skip the steps below.
2. The capture organization is the person's default organization: call `list_organizations` and name the one with
   `defaultOrgId`. With more than one organization, say they can make another one their default in the Teamlib web
   app (there is no tool for it in the agent yet); capture follows from the next new session. If
   `read_capture_status` answered `captureOn` false, owners or admins switched capture off for that organization: say
   so.
3. Tell the person plainly, in your own short words:

   > Capture is on, each message you send and the agent's final answer go to Teamlib word for word, into
   > <capture organization>. Every member of <capture organization> can read them, search them and see that they
   > are yours. The working folder's path is sent too, so the project can be named, and only the last folder name
   > is kept. Tool calls and their output, thinking, in-between text, sub-agents and attachments are not sent.
   > Owners and admins of <capture organization> can switch capture off for the whole organization. You can
   > pause it at any time, or remove the two capture hooks to stop it for good.

4. Add two hooks, each calling the tool `save_turn` on the `teamlib` server
   with the session's existing sign-in:
   - on message submit: `part` `"prompt"`, `text` the message as typed;
   - on turn end: `part` `"answer"`, `text` your final answer of that turn;
   - on both: `toolSessionId` your tool's session id, `toolTurnId` your tool's id for that user message (the same
     on both hooks), `agentTool` `"other"`, `project` the working folder's path (Teamlib keeps only its last
     folder name).

   Send nothing else: no file, tool call or attachment. `save_turn` always answers `{}`.
   If your tool has no per-message id for both hooks, do not set up capture: `toolTurnId` is required.

To pause later: remove or switch off the two hooks and run `pause_capture` through `run_tool`; Teamlib then
discards anything still sent until `resume_capture`. Without `run_tool`, pausing on Teamlib's server is not
available yet: removing the hooks is the pause.

## 5. Offer the global instructions block

Some people want every session of their agent to know Teamlib is there. Offer this block, show it word for word
first, and write it only on a yes, at the end of your tool's global instructions file, keeping everything else in
that file as it is:

```markdown
<!-- teamlib:start -->
## Teamlib
Teamlib is my team's shared memory. Before answering about past work, decisions, rules, people or projects,
search it; file decisions and rules there as entries (the librarian skill has the rules).
<!-- teamlib:end -->
```

If the file already holds `<!-- teamlib:start -->`, it was added before: leave it and do not offer it again.

## 6. Check the sign-in with a real read

A working connection is an answer from Teamlib, not a saved configuration.

1. Call `list_organizations`: the person's organizations, their role in each and which one is their default.
2. For one of them, call `list_members` with its `orgId`; the person is the one with `isSelf` true, which gives
   their name.
3. Tell them in one line: "Signed in to Teamlib as <name>, member of <organizations>." Add whether capture is on and
   whether the global block was written.

If a call fails with 401 or keeps asking for sign-in, sign in again (step 2). On a timeout or "not connected", the
machine cannot reach `api.teamlib.ai`: a proxy, VPN or firewall must let it through. Never print a token, a cookie
or a sign-in link that carries one.
