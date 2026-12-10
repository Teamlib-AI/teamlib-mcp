1. Run `claude plugin list --json` and look for `{{capturePlugin}}@teamlib`.
   - Installed and enabled: capture is already on; change nothing.
   - Installed but disabled: the member paused it. Leave it paused and mention {{command.resume}}.
   - Not installed: run `claude plugin install {{capturePlugin}}@teamlib --scope user`.
2. After an install, the member types `/reload-plugins` (or starts a new session) for capture to start in this
   session.
