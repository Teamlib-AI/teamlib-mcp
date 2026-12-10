#!/bin/sh
# Teamlib checkpoint (Stop). Counts the member's messages per session in the plugin's own data folder and, every
# interval, asks the agent once to file this session's note and decisions. A hook holds no Teamlib token, so it can
# only ask. Calls no network; quiet when switched off, before the interval and on a turn it already continued.
input=$(cat)
case ${CLAUDE_PLUGIN_OPTION_CHECKPOINT:-true} in false | 0 | no) exit 0 ;; esac
if printf '%s' "$input" | grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then exit 0; fi
session=$(printf '%s' "$input" | sed -n 's/.*"session_id"[[:space:]]*:[[:space:]]*"\([A-Za-z0-9_-]*\)".*/\1/p' | head -n 1)
[ -n "$session" ] || exit 0
interval=${CLAUDE_PLUGIN_OPTION_CHECKPOINT_INTERVAL:-15}
case $interval in '' | *[!0-9]* | 0) interval=15 ;; esac
dir="${CLAUDE_PLUGIN_DATA:?}/checkpoints"
mkdir -p "$dir" || exit 0
count=$(cat "$dir/$session" 2>/dev/null)
case $count in '' | *[!0-9]*) count=0 ;; esac
count=$((count + 1))
printf '%s\n' "$count" >"$dir/$session" || exit 0
[ $((count % interval)) -eq 0 ] || exit 0
printf '{"decision":"block","reason":"%s"}\n' "{{text.checkpointAsk}}"
