1. Run `claude plugin list --json` and look for `{{capturePlugin}}@teamlib`. The install line installs it switched
   off, so it is either missing or off until this step.
   - Enabled: capture is already on; change nothing.
   - Disabled, and step 4's `{{tools.status}}` said paused: the member paused it. Leave it paused and mention
     {{command.resume}}.
   - Disabled otherwise: run `claude plugin enable {{capturePlugin}}@teamlib`.
   - Not installed: run `claude plugin install {{capturePlugin}}@teamlib --scope user`, then
     `claude plugin enable {{capturePlugin}}@teamlib`.
2. After enabling, the member types `/reload-plugins` (or starts a new session) for capture to start in this
   session.
