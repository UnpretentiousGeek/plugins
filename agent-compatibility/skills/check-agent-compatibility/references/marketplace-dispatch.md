# Marketplace dispatch

These instructions apply on Codex and Claude Code. Cursor uses the original skill instructions. Apply the host's delegation and approval rules before launching a worker.

- **Claude Code.** Launch the four reviewers with the agent tool as `agent-compatibility:compatibility-scan-review`, `agent-compatibility:startup-review`, `agent-compatibility:validation-review`, and `agent-compatibility:docs-reliability-review`. Always pass `model: "sonnet"`, because the agent files name a Cursor-only model.
- **Codex.** Codex does not load plugin agents. For each reviewer, spawn a worker with the host's agent tool and give it the text of `agents/<name>.md` (three folders above this file), plus the repository path. Use `gpt-6-luna` at high effort if supported.

`readonly: true` in the agent files has no effect on these hosts. Tell each reviewer not to edit tracked files. They still need to run the scanner, startup, and validation commands, so do not use a sandbox that blocks those commands.
