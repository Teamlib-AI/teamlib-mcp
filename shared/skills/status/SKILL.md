---
name: status
description: Show whether Teamlib is connected, which organization captured sessions go to, whether capture is on or paused on this machine and on the server, and the checkpoint setting.
disable-model-invocation: true
---

# Teamlib status

Check each of these and report them in a short list. Change nothing.

{{note.hiddenTools}}

1. **Sign-in.** Call `list_organizations`. An answer means connected; name the organizations. A sign-in error
   means not connected: point at {{command.setup}}.
2. **Capture on this machine.** {{fragment.machine}}
3. **Capture on the server.** Run `{{tools.status}}` through `{{tools.run}}`: paused or not, the capture organization (the member's
   default organization), the last capture and any refusals since. If `captureOn` is false,
   say that owners or admins of that organization switched capture off for all of it, so nothing is kept there. If the machine and the server disagree, say so: for example
   on here but paused on the server means sessions are sent and dropped; {{command.resume}} fixes both. If
   `{{tools.run}}` is not in your tool list, this part is not available yet: say so plainly, and report the rest.
4. **Checkpoints.** {{fragment.checkpoints}}
5. **Hooks that never ran.** {{fragment.hooks}}

Never print a token, a cookie or a sign-in link that carries one.
