# Cursor pstack for Codex and Claude Code

Both marketplaces install the same `pstack/` and `cursor-team-kit/` directories from Cursor. Install both: pstack uses the `deslop`, `control-cli`, and `control-ui` skills from Cursor Team Kit. The fork adds marketplace manifests and [host-specific model routing](pstack/skills/poteto-mode/references/marketplace-dispatch.md).

## Codex

```sh
codex plugin marketplace add UnpretentiousGeek/plugins
codex plugin add pstack@cursor-pstack-codex
codex plugin add cursor-team-kit@cursor-pstack-codex
```

Cursor Team Kit adds its two coding rules through a hook. Codex runs it only after you trust it in `/hooks`.

## Claude Code

```sh
claude plugin marketplace add UnpretentiousGeek/plugins
claude plugin install pstack@unpretentiousgeek-plugins
claude plugin install cursor-team-kit@unpretentiousgeek-plugins
```

Start a fresh session and run `/pstack:poteto-mode`. Claude Code uses the signed-in Codex CLI for explicitly selected Codex roles.

## Updates

Merge `upstream/main` from `cursor/plugins` to update pstack and the other Cursor plugins. When Cursor changes the version of pstack or Cursor Team Kit, use the same version in that plugin's `.claude-plugin/plugin.json` and `.codex-plugin/plugin.json`. `cursor-team-kit/.claude-plugin/agents/ci-watcher.md` is a copy of Cursor's agent with a Claude model, so copy over any change Cursor makes to it.

Refresh the marketplace with `codex plugin marketplace upgrade cursor-pstack-codex` or `claude plugin marketplace update unpretentiousgeek-plugins`. If the previous 1.16.0 plugin remains installed, remove it and install pstack again from the refreshed marketplace.
