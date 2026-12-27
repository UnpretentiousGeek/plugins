# Cursor plugins for Claude Code and Codex

This fork packages Cursor's plugins for Claude Code and Codex as well as Cursor. For pstack, see [Cursor pstack for Codex and Claude Code](CODEX-PSTACK.md).

## Install

Replace `thermos` with any plugin name from the [plugin table](README.md#plugins). A few are Cursor only: see [the list and the reasons](CLAUDE-CODEX-SKIPPED.md).

### Claude Code

```sh
claude plugin marketplace add UnpretentiousGeek/plugins
claude plugin install thermos@unpretentiousgeek-plugins
```

### Codex

```sh
codex plugin marketplace add UnpretentiousGeek/plugins
codex plugin add thermos@cursor-pstack-codex
```

Start a fresh session after installing.

## Sign in to connectors

Most connectors use browser sign-in. On Claude Code, open `/mcp` and choose the server. On Codex, run `codex mcp login <server>`.

These connectors need a key instead. On Claude Code, `/plugin` asks for it when you enable the plugin. On Codex, set the environment variable before starting Codex:

| Plugin | Setting or variable |
| --- | --- |
| `brevo` | `BREVO_MCP_TOKEN` |
| `createos` | `CREATEOS_API_KEY` |
| `fitmetrics` | `FITMETRICS_API_KEY` |
| `github` | `GITHUB_PERSONAL_ACCESS_TOKEN` |
| `hunter` | `HUNTER_API_KEY` |
| `similarweb` | `SIMILARWEB_API_KEY` |
| `smartsheet` | `SMARTSHEET_API_TOKEN` |
| `stable` | `STABLE_API_KEY` |
| `wrike` | `WRIKE_ACCESS_TOKEN` |

On Claude Code, `netsuite`, `rippling`, and `vanta` also ask for your account's server address.

## Differences from Cursor

- **Host instructions.** Skills that use Cursor-only tools, models, or folders point to a `references/marketplace-dispatch.md` file with the Claude Code and Codex equivalents.
- **Hooks.** `advisor`, `continual-learning`, `cursor-team-kit`, and `ralph-loop` use hooks. On Codex, trust them once in `/hooks` or they do not run. The hooks need `jq`, and `continual-learning` also needs `bun`. `cursor-team-kit` needs neither.
- **Loop limit.** Claude Code stops a `ralph-loop` run after eight continuations in a row with no tool call. Set `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP` to change the limit.
- **Agents.** Claude Code loads plugin agents. Codex does not, so the skills tell it to start a worker with the agent file's text.
- **Canvases.** `docs-canvas` and `pr-review-canvas` produce an HTML page.

## Update from Cursor

```sh
git fetch upstream main
git merge upstream/main
node scripts/generate-marketplace-manifests.mjs
```

The script rebuilds the manifests and both marketplaces from Cursor's files, and the skipped list with them. Add `--check` to report stale files without writing. Commit the result, then refresh each host:

```sh
claude plugin marketplace update unpretentiousgeek-plugins
codex plugin marketplace upgrade cursor-pstack-codex
```
