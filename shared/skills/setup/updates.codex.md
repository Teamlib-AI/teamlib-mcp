Codex does not update plugins from this marketplace by itself. Show the member the manual update, run in a
terminal:

`codex plugin marketplace upgrade teamlib && codex plugin add teamlib@teamlib && codex plugin add {{capturePlugin}}@teamlib`

Then they trust the changed hooks again in `/hooks` and start a new session.
