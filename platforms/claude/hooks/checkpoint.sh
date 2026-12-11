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
printf '{"decision":"block","reason":"%s"}\n' "Teamlib checkpoint after $count messages. The teamlib:librarian skill asks for this now: write or update this session's session note entry (what was worked on, decided and left open) and a separate entry for each decision or rule that came up since the last checkpoint, updating an existing entry instead of adding a duplicate (mcp__plugin_teamlib_teamlib__write_entry), then the facts each entry states (mcp__plugin_teamlib_teamlib__write_facts through mcp__plugin_teamlib_teamlib__exec_write_tool, or facts on mcp__plugin_teamlib_teamlib__write_entry where Teamlib has no write_facts). Through Teamlib's runners, once Teamlib serves them: read_session (through mcp__plugin_teamlib_teamlib__exec_read_tool) with agentTool claude-code and toolSessionId $session lists this session's turns and their ids, which link each entry to the turns it came from (turnIds on mcp__plugin_teamlib_teamlib__write_entry, or link_entry_to_turns through mcp__plugin_teamlib_teamlib__exec_write_tool); and this session can carry a project and labels (annotate_session with the session's id, through mcp__plugin_teamlib_teamlib__exec_write_tool), which find it later and, once set, need no change. Without the runners, linking and labelling are not available yet. Without the plugin's sign-in, whichever other Teamlib tools are present, such as a claude.ai Teamlib connector, do this under their real names; with no Teamlib tools at all, the one step is a line to the member that Teamlib needs its one-time sign-in (/mcp, then plugin:teamlib:teamlib, then Authenticate). With nothing new to file, no call is needed. Afterwards, one short line to the member says what was filed."
