---
name: pause
description: Pause Teamlib capture, so this machine stops sending messages and answers to Teamlib.
disable-model-invocation: true
---

<!-- Generated from shared/skills/pause/SKILL.md by `pnpm build`. Edit that file, not this one. -->

# Pause Teamlib capture

The member asked to pause capture. Do both steps, then report.

1. **This machine.** Run `claude plugin disable teamlib-capture@teamlib`. A disabled plugin runs no hooks, so
   from the next session on nothing leaves this machine. If it says the plugin is not installed, capture was never
   on here: say so and skip to step 2.
2. **The server.** Call `pause_capture`. Teamlib then drops anything still sent, on this and every other machine
   of the member, until they resume.
3. **Report** in two lines: capture is paused here and on the server. For this open session to stop sending too,
   the member types `/reload-plugins` (or starts a new session). /teamlib:resume turns it back on.

Pausing changes nothing else: search, entries and checkpoints keep working.
