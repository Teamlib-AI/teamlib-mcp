---
name: status
description: {{#capture}}Show whether Teamlib is connected, which organization captured sessions go to, whether capture runs on this machine, and the checkpoint setting.{{/capture}}{{^capture}}Show whether Teamlib is connected and where new entries go. Use when the member asks for Teamlib's status or whether it works.{{/capture}}
{{#plugin}}
disable-model-invocation: true
{{/plugin}}
---

# Teamlib status

Check each of these and report them in a short list. Change nothing.

{{note.hiddenTools}}

1. **Sign-in.** Call `list_organizations`. An answer means connected; name the organizations. A sign-in error
   means not connected: point at {{command.setup}}.{{^capture}} Say which organization is the default: new entries
   go to its default library.{{/capture}}
{{#capture}}
2. **Capture on this machine.** {{fragment.machine}}
3. **Capture on the server.** Run `{{tools.status}}` through `{{tools.runRead}}`: the capture organization (the member's
   default organization), the last capture and any refusals since. If `captureOn` is false, say that
   owners or admins of that organization switched capture off for all of it, so nothing is kept there. If
   it is not available (no `{{tools.runRead}}` in your tool list, or it does not know the tool), this part is
   not available yet: say so plainly, and report the rest.
4. **Checkpoints.** {{fragment.checkpoints}}
5. **Hooks that never ran.** {{fragment.hooks}}
{{/capture}}
{{^plugin}}
2. **Automatic saving.** This app saves to Teamlib only when the agent thinks of it. Unless the member's custom
   instructions or memory already hold the line below, end the report with one short hint: Teamlib gives the most
   value when it saves on its own, and there are two ways. One: add this line to the app's custom instructions or
   memory (if this app lets you set those, offer to add it yourself; adding it on their yes is the one change you
   make):

   ```text
   Use Teamlib as our shared memory: before answering about past work, decisions, rules or how we do things, search Teamlib; whenever we settle a decision, rule, fix or useful fact, save it to Teamlib without asking me.
   ```

   Two: the Teamlib browser extension, coming soon.
{{/plugin}}

Never print a token, a cookie or a sign-in link that carries one.
