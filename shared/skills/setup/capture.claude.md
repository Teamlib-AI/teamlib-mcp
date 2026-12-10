1. Run `claude plugin list --json` and look for `{{capturePlugin}}@teamlib`. The install line installs it enabled.
   - Enabled: capture is on; change nothing.
   - Disabled, and step 4's `{{tools.status}}` said paused: the member paused it. Leave it paused and mention
     {{command.resume}}.
   - Disabled otherwise: run `claude plugin enable {{capturePlugin}}@teamlib`.
   - Not installed: run `claude plugin install {{capturePlugin}}@teamlib --scope user`.
2. After enabling or installing it, the member types `/reload-plugins` (or starts a new session) for capture to
   start in this session.
