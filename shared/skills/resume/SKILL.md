---
name: resume
description: Resume Teamlib capture after a pause.
disable-model-invocation: true
---

# Resume Teamlib capture

The member asked to turn capture back on.

1. **This machine.** Run `claude plugin enable {{capturePlugin}}@teamlib`. If it is not installed, capture was
   never set up here: run {{command.setup}} instead, which explains what is captured first, and stop.
2. **The server.** Call `{{tools.resume}}`.
3. **Report:** capture is on again; for this open session the member types `/reload-plugins` (or starts a new
   session). Remind them in one line what is sent and who can read it ({{command.help}} has the details).
