The plugin's own hooks send it, so nothing needs installing. One check: run `claude plugin list --json`. If it still
shows the retired `teamlib-capture@teamlib`, it is no longer needed: run `{{command.legacyCaptureRemove}}`.
