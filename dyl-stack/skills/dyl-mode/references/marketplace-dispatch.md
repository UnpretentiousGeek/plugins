# Marketplace dispatch

These instructions apply on Codex and Claude Code. Cursor uses the original skill instructions. Apply the host's delegation and approval rules before launching a worker.

Also read pstack's `poteto-mode/references/marketplace-dispatch.md`. It sets the models, delegation, and panel rules for everything dyl-stack routes to.

- **Installing requirements.** `/add-plugin` is a Cursor command. Give the user these instead, once per missing plugin: `claude plugin install <name>@unpretentiousgeek-plugins` on Claude Code, or `codex plugin add <name>@cursor-pstack-codex` on Codex. The Figma plugin comes from the host's own directory, not from this marketplace.
- **Finding skills.** Claude Code lists plugin skills with a prefix, such as `pstack:setup-pstack`. A skill that cannot be invoked can still be read from its file beside a listed one.
- **Agents.** On Claude Code, launch `dyl-stack:dyl-agent`, `thermos:thermo-nuclear-review-subagent`, and `thermos:thermo-nuclear-code-quality-review-subagent`, and put the absolute path of each `SKILL.md` they must read in the prompt. Codex does not load plugin agents. Give a worker the text of the agent's file instead, and treat `thermos` as installed when its `thermos` skill is listed.
- **`generalPurpose`.** Use `general-purpose` on Claude Code and the default worker on Codex. For `model: inherit`, omit the model.
- **Bugbot.** The local `bugbot` subagent is a Cursor built-in. Skip that worker in a deep review and report the missing seat. Bugbot checks and comments already on a PR still count.
- **Repo standards.** Read `CLAUDE.md` as well as `AGENTS.md` and `.cursor/rules/`.
