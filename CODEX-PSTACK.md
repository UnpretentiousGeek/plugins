# Cursor pstack for Codex and Claude Code

Both marketplaces install the same `pstack/` directory from Cursor. They also offer `cursor-team-kit`, cut down to the three skills pstack uses: `deslop`, `control-cli`, and `control-ui`. Install both. The fork adds marketplace manifests and [host-specific model routing](pstack/skills/poteto-mode/references/marketplace-dispatch.md).

## Codex

```sh
codex plugin marketplace add UnpretentiousGeek/plugins
codex plugin add pstack@cursor-pstack-codex
codex plugin add cursor-team-kit@cursor-pstack-codex
```

## Claude Code

```sh
claude plugin marketplace add UnpretentiousGeek/plugins
claude plugin install pstack@unpretentiousgeek-plugins
claude plugin install cursor-team-kit@unpretentiousgeek-plugins
```

Start a fresh session and run `/pstack:poteto-mode`. Claude Code uses the signed-in Codex CLI for explicitly selected Codex roles.

## Updates

Merge `upstream/main` from `cursor/plugins` to update pstack and the other Cursor plugins. Then copy the three Cursor Team Kit skills again:

```sh
for skill in deslop control-cli control-ui; do
  rm -rf "marketplace/cursor-team-kit/skills/$skill"
  cp -R "cursor-team-kit/skills/$skill" marketplace/cursor-team-kit/skills/
done
```

When Cursor changes the version of pstack or Cursor Team Kit, use the same version in the `.claude-plugin/plugin.json` and `.codex-plugin/plugin.json` files under `pstack/` or `marketplace/cursor-team-kit/`.

Refresh the marketplace with `codex plugin marketplace upgrade cursor-pstack-codex` or `claude plugin marketplace update unpretentiousgeek-plugins`. If the previous 1.16.0 plugin remains installed, remove it and install pstack again from the refreshed marketplace.
