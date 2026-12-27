# Marketplace dispatch

These instructions apply on Codex and Claude Code. Cursor uses the original skill instructions. Apply the host's delegation and approval rules before launching a worker.

- **Claude Code.** Launch `thermos:thermo-nuclear-review-subagent` and `thermos:thermo-nuclear-code-quality-review-subagent` with the agent tool in one message. Pass `model: "opus"` unless the user chose a model.
- **Codex.** Codex does not load plugin agents. Spawn two workers with the host's agent tool, in read-only mode when available. Give each the text of its file in `agents/` (three folders above this file). Use `gpt-6.3-astra` at max effort if supported, and pass the model ID and reasoning effort separately.
- **Rubrics.** The review skills can be hidden from a worker's skill list. Put the absolute path of `../../thermo-nuclear-review/SKILL.md` or `../../thermo-nuclear-code-quality-review/SKILL.md`, resolved from this file, in each worker's prompt and tell it to read the file in full.
- **Gathering context.** Collect the diff and changed files in the parent with normal shell and read tools. The `shell` and `explore` subagent types are Cursor names.

If the host cannot run workers, run both passes one after the other in the parent and say that they were not independent.
