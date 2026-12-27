#!/bin/bash

# Claude Code and Codex hook: marketplace-hook.sh edit|subagent|stop
# Runs the Cursor hooks with Cursor's input shape and converts their answer.

set -euo pipefail

HOOKS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INPUT=$(cat)
command -v jq >/dev/null 2>&1 || exit 0

export CURSOR_PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(jq -r '.cwd // "."' <<< "$INPUT")}"

# Usage: cursor_input '<jq object with the event fields>' [jq args...]
cursor_input() {
  local fields="$1"
  shift
  jq "$@" "{conversation_id: .session_id, transcript_path: .transcript_path} + $fields" <<< "$INPUT"
}

case "$1" in
  edit)
    # Codex sends one patch that can touch several files; Claude Code sends one path.
    jq -r '.tool_input | .file_path // .notebook_path //
      ((.command // "") | [scan("(?m)^\\*\\*\\* (?:Add|Update|Delete) File: (.+)$")[]] | .[])' <<< "$INPUT" |
      while IFS= read -r path; do
        [[ "$path" == /* ]] || path="$CURSOR_PROJECT_DIR/$path"
        cursor_input '{file_path: $path}' --arg path "$path" | bash "$HOOKS/mark-pending.sh"
      done
    ;;
  subagent)
    cursor_input '{subagent_type: "advisor-subagent", status: "completed", summary: .last_assistant_message}' |
      bash "$HOOKS/record-consult.sh"
    ;;
  stop)
    cursor_input '{text: (.last_assistant_message // "")}' | bash "$HOOKS/capture-response.sh"
    cursor_input '{status: "completed"}' | bash "$HOOKS/stop-hook.sh" |
      jq 'select(.followup_message) | {decision: "block", reason: .followup_message}'
    ;;
esac
