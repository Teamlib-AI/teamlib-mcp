---
name: status
description: Show whether Teamlib is connected, which organization captured sessions go to, whether capture is on or paused on this machine and on the server, and the checkpoint setting.
disable-model-invocation: true
---

# Teamlib status

Check each of these and report them in a short list. Change nothing.

1. **Sign-in.** Call `list_organizations`. An answer means connected; name the organizations. A sign-in error
   means not connected: point at {{command.setup}}.
2. **Capture on this machine.** Run `claude plugin list --json` and find `{{capturePlugin}}@teamlib`:
   - not installed: capture was never turned on (point at {{command.setup}});
   - `"enabled": false`: paused on this machine; nothing leaves it (point at {{command.resume}});
   - `"enabled": true`: on.
3. **Capture on the server.** Call `{{tools.status}}`: paused or not, the capture organization, the last capture
   and any refusals since (such as a plan limit). If the machine and the server disagree, say so: for example
   enabled here but paused on the server means sessions are sent and dropped; {{command.resume}} fixes both.
4. **Checkpoints.** The session-start note says whether they are on and how often; they change in `/config`,
   under Teamlib.
5. **Hooks that never ran.** Capture on but no capture since this machine started using Teamlib: the member checks
   `/hooks` for the Teamlib hooks and that they are signed in (`/mcp`).

Never print a token, a cookie or a sign-in link that carries one.
