# Changelog: Teamlib capture for Claude

## 0.2.0 (not released)

- On from the install, with nothing to switch on; `/teamlib:setup` and the session-start line say what it sends,
  who can read it and how to pause or remove it. Installing it installs `teamlib` too, so one line installs
  everything.
- Sends the working folder's path as the project; Teamlib keeps only its last folder name.
- Sends to Teamlib's `save_turn` with the renamed fields: the agent tool and its session and turn ids.

## 0.1.0

- First version. Sends each message you type and the agent's final answer to Teamlib, word for word, through the
  teamlib plugin's sign-in. Shows one line at the start of every session. Disable the plugin to pause capture.
