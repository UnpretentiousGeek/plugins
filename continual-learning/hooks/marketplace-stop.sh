#!/bin/bash

# Claude Code and Codex Stop hook. Runs the Cursor hook with Cursor's input shape and converts its answer.

set -euo pipefail

HOOKS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INPUT=$(cat)
command -v jq >/dev/null 2>&1 || exit 0
command -v bun >/dev/null 2>&1 || exit 0

cd "${CLAUDE_PROJECT_DIR:-$(jq -r '.cwd // "."' <<< "$INPUT")}"

jq '{
  conversation_id: .session_id,
  generation_id: .turn_id,
  status: "completed",
  loop_count: (if .stop_hook_active then 1 else 0 end),
  transcript_path: .transcript_path
}' <<< "$INPUT" | bun run "$HOOKS/continual-learning-stop.ts" |
  jq 'select(.followup_message) | {decision: "block", reason: .followup_message}'
