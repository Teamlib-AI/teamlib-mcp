#!/bin/sh
# Teamlib session end (SessionEnd). Removes this session's checkpoint count from the plugin's own data folder.
input=$(cat)
session=$(printf '%s' "$input" | sed -n 's/.*"session_id"[[:space:]]*:[[:space:]]*"\([A-Za-z0-9_-]*\)".*/\1/p' | head -n 1)
[ -n "$session" ] && rm -f "${CLAUDE_PLUGIN_DATA:?}/checkpoints/$session"
exit 0
