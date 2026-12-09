Run `claude plugin list --json` and find `{{capturePlugin}}@teamlib`:
   - not installed: capture was never set up here (point at {{command.setup}});
   - `"enabled": false`: off on this machine, so nothing leaves it: paused if step 3 says paused, else never turned
     on (point at {{command.resume}} or {{command.setup}});
   - `"enabled": true`: on.
