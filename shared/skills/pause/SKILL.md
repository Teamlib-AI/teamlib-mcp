---
name: pause
description: Pause Teamlib capture, so this machine stops sending messages and answers to Teamlib.
disable-model-invocation: true
---

# Pause Teamlib capture

The member asked to pause capture. Do both steps, then report.

{{note.hiddenTools}}

1. **This machine.** {{fragment.machine}}
2. **The server.** Call `{{tools.pause}}`. Teamlib then drops anything still sent, on this and every other machine
   of the member, until they resume.
3. **Report** plainly, in these words or close to them: "Capture is paused here and on Teamlib's server. It stops
   fully {{fragment.stops}}. Until then this session's hooks may still send a
   message or an answer, and Teamlib discards what arrives, so nothing is kept. {{command.resume}} turns it back
   on."

Pausing changes nothing else: search, entries and checkpoints keep working.
