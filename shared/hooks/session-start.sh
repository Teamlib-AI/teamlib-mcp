#!/bin/sh
# Teamlib session-start note (SessionStart: startup, resume, clear, compact). Reads only its own input, the
# plugin's options and the host's plugin settings; writes nothing and calls no network. The model gets the librarian
# context and this session's id; the member sees that capture is on, whether checkpoints are on, and, while the
# retired teamlib-capture plugin is still enabled, how to remove it (capture is part of this plugin now).
input=$(cat)
session=$(printf '%s' "$input" | sed -n 's/.*"session_id"[[:space:]]*:[[:space:]]*"\([A-Za-z0-9_-]*\)".*/\1/p' | head -n 1)
interval=${CLAUDE_PLUGIN_OPTION_CHECKPOINT_INTERVAL:-15}
case $interval in '' | *[!0-9]* | 0) interval=15 ;; esac
case ${CLAUDE_PLUGIN_OPTION_CHECKPOINT:-true} in
  false | 0 | no) checkpoint="{{text.checkpointNoticeOff}}" ;;
  *) checkpoint="{{text.checkpointNoticeOn}}" ;;
esac
notice="{{text.captureNotice}} $checkpoint"
if {{legacy.check}}; then notice="$notice {{text.legacyCaptureNotice}}"; fi
context="{{text.sessionContext}}"
printf '{"systemMessage":"%s","hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"%s"}}\n' "$notice" "$context"
