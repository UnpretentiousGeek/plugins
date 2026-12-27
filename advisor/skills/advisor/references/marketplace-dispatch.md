# Marketplace dispatch

These instructions apply on Codex and Claude Code. Cursor uses the original skill instructions. Apply the host's delegation and approval rules before launching a worker.

The advisor should be stronger than, or at least different from, the session model.

| Host | Default advisor | `model` in `state.json` |
| --- | --- | --- |
| Claude Code | Native agent on the `opus` alias | `opus` |
| Codex | `gpt-6.3-astra` at max effort if supported | `gpt-6.3-astra` |

- **Claude Code.** Launch `advisor:advisor-subagent` with the agent tool and always pass `model`, because the agent file names a Cursor-only model. The tool takes aliases such as `opus`, `sonnet`, or `fable`, not full model IDs. `/advisor <model>` also accepts a Codex model. For that, check `codex debug models`, write the briefing to a local file, then run `codex -a never exec --sandbox read-only --model gpt-6.3-astra -c 'model_reasoning_effort="max"' - < "$brief_file"` with the text of `agents/advisor-subagent.md` at the top of the file. To resume a native advisor, message the agent ID you saved.
- **Codex.** Codex does not load plugin agents. Spawn a worker with the host's agent tool, in read-only mode when available. Give it the text of `agents/advisor-subagent.md` (three folders above this file), then the briefing. Pass the model ID and reasoning effort separately.
- **Recording a consult.** The plugin's hook records consults with `advisor:advisor-subagent` on Claude Code. After any other consult, including every consult on Codex, do it yourself while advisor mode is on here: add 1 to `consults`, set `last_consult_at`, append the advice to `.cursor/advisor/log.md`, and delete `.cursor/advisor/pending`.
- **State.** Keep it in `.cursor/advisor/` on every host. The hooks read it there.
- **Hooks on Codex.** The end-of-turn nudge runs only after the user trusts the plugin's hooks in `/hooks`. Say so once when enabling advisor mode.

Custom Modes are a Cursor feature. Skip that suggestion.
