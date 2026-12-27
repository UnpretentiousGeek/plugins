#!/bin/bash

# Claude Code and Codex Stop hook. Runs the Cursor hooks with Cursor's input shape and converts their answer.

set -euo pipefail

HOOKS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INPUT=$(cat)
command -v jq >/dev/null 2>&1 || exit 0

export CURSOR_PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(jq -r '.cwd // "."' <<< "$INPUT")}"

jq '{text: (.last_assistant_message // "")}' <<< "$INPUT" | bash "$HOOKS/capture-response.sh"
jq '{status: "completed", loop_count: 0}' <<< "$INPUT" | bash "$HOOKS/stop-hook.sh" |
  jq 'select(.followup_message) | {decision: "block", reason: .followup_message}'
