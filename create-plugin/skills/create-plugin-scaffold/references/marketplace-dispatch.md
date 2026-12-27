# Marketplace dispatch

These instructions apply on Codex and Claude Code. Cursor uses the original skill instructions. Apply the host's delegation and approval rules before launching a worker.

Ask which hosts the plugin is for if the request does not say. For a Cursor plugin, follow the original skill, including its output location. For the other hosts, keep `skills/` shared and change these parts:

| | Claude Code | Codex |
| --- | --- | --- |
| Manifest | `.claude-plugin/plugin.json` | `.codex-plugin/plugin.json` |
| Marketplace | `.claude-plugin/marketplace.json` | `.agents/plugins/marketplace.json` |
| MCP servers | `.mcp.json`, or the file `mcpServers` names | The file `mcpServers` names |
| Hooks | `hooks/hooks.json`, with events such as `Stop` and `PostToolUse` | The same format. The user must trust them in `/hooks`. |
| Agents | `agents/*.md` | Not loaded from plugins |
| Rules (`.mdc`) | Not loaded | Not loaded |
| Default location | The current repository, or the path the user gives | The current repository, or the path the user gives |
| Check | `claude plugin validate <path>` | `codex plugin marketplace add <path>`, then `codex plugin add <name>@<marketplace>` |

- Start every path in a Claude Code or Codex manifest with `./`.
- Cursor's hook events and input fields differ from the other hosts. Do not reuse a Cursor hook file unchanged.
- Apply the rules in `rules/plugin-quality-gates.mdc` (three folders above this file) with the manifest and location from this table.
- When launching the `plugin-architect` agent, use `create-plugin:plugin-architect` on Claude Code. On Codex, give a worker the text of `agents/plugin-architect.md`.
