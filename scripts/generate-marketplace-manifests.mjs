#!/usr/bin/env node

// Generates the Claude Code and Codex manifests and marketplaces from Cursor's marketplace.
//
//   node scripts/generate-marketplace-manifests.mjs          write the files
//   node scripts/generate-marketplace-manifests.mjs --check  exit 1 if any file is out of date
//
// Run it after every merge from cursor/plugins. Hand-written manifests keep their content and get only the version.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = process.argv.includes("--check");
const REPOSITORY = "https://github.com/UnpretentiousGeek/plugins";
const CLAUDE = ".claude-plugin/plugin.json";
const CODEX = ".codex-plugin/plugin.json";
const CLAUDE_MARKETPLACE = ".claude-plugin/marketplace.json";
const CODEX_MARKETPLACE = ".agents/plugins/marketplace.json";
const SKIPPED = "CLAUDE-CODEX-SKIPPED.md";

const HAND_WRITTEN = new Set([`pstack/${CLAUDE}`, `pstack/${CODEX}`, `origin-apps/${CLAUDE}`]);
const DESCRIPTIONS = {
  pstack:
    "Cursor pstack workflows for Claude Code and Codex, including planning, implementation, code review, and verification.",
};
const HOOKS = "hooks/marketplace-hooks.json";

const CURSOR_CLIENT = "Signs in through an OAuth client that only Cursor holds.";
const VENDOR_BLOCKED = {
  front: CURSOR_CLIENT,
  "quickbooks-online": CURSOR_CLIENT,
  xero: CURSOR_CLIENT,
  zendesk: "Zendesk registers each OAuth client itself, and offers no automatic registration.",
};
const PLAIN_SERVER_KEYS = new Set(["type", "url", "placement", "command", "args"]);
const ATTRIBUTION_HEADER = "X-Cursor-Plugin";
const VARIABLE = /\$\{([A-Z0-9_]+)\}/g;

const read = (path) => JSON.parse(readFileSync(join(ROOT, path), "utf8"));
const has = (path) => existsSync(join(ROOT, path));
const outputs = new Map();
const json = (path, value) => outputs.set(path, `${JSON.stringify(value, null, 2)}\n`);

function servers(source) {
  return has(`${source}/mcp.json`) ? read(`${source}/mcp.json`).mcpServers : undefined;
}

// Why neither host can run this plugin, or undefined when both might.
function blocked(name, manifest, mcp) {
  if (VENDOR_BLOCKED[name]) return VENDOR_BLOCKED[name];
  if (manifest.minClientVersions?.cursor === "never") return "Published for Grok Bot only.";
  if (!mcp) return "Cursor runs the server, so there is no endpoint to connect to.";
  for (const server of Object.values(mcp)) {
    const host = server.url?.includes("${") ? "" : server.url && new URL(server.url).hostname;
    if (host === "api.cursor.com") return "Cursor runs the server and accepts only its own clients.";
    if (server.auth) return "Needs an OAuth client registered in advance.";
    if (host?.endsWith(".googleapis.com")) return "Google needs an OAuth client registered in advance.";
  }
  return undefined;
}

const isPlain = (server) => Object.keys(server).every((key) => PLAIN_SERVER_KEYS.has(key));
const variables = (text = "") => [...text.matchAll(VARIABLE)].map((match) => match[1]);

function portableHeaders(server) {
  return Object.entries(server.headers ?? {}).filter(([header]) => header !== ATTRIBUTION_HEADER);
}

function claudeServers(manifest, mcp) {
  if (Object.values(mcp).every((server) => isPlain(server) && !variables(server.url).length)) {
    return { mcpServers: "./mcp.json" };
  }
  const userConfig = {};
  const substitute = (text, sensitive) =>
    text.replace(VARIABLE, (_, key) => {
      const declared = manifest.variables?.properties?.[key];
      userConfig[key] = {
        type: "string",
        title: declared?.title ?? key,
        description: declared?.description ?? `See the plugin's README.md for how to get ${key}.`,
        required: true,
        ...(declared?.default !== undefined && { default: declared.default }),
        ...(sensitive && { sensitive: true }),
      };
      return `\${user_config.${key}}`;
    });
  const mcpServers = Object.fromEntries(
    Object.entries(mcp).map(([name, server]) => {
      const headers = portableHeaders(server).map(([header, value]) => [header, substitute(value, true)]);
      const url = substitute(server.url, false);
      return [name, { type: "http", url, ...(headers.length && { headers: Object.fromEntries(headers) }) }];
    }),
  );
  return { mcpServers, ...(Object.keys(userConfig).length && { userConfig }) };
}

// Codex reads secrets only from environment variables and does not expand variables in a URL.
function codexServers(mcp) {
  if (Object.values(mcp).some((server) => variables(server.url).length)) return undefined;
  if (Object.values(mcp).every(isPlain)) return { mcpServers: "./mcp.json" };
  const mcpServers = Object.fromEntries(
    Object.entries(mcp).map(([name, server]) => {
      const converted = { type: "http", url: server.url };
      for (const [header, value] of portableHeaders(server)) {
        const [, bearer, key] = /^(Bearer )?\$\{([A-Z0-9_]+)\}$/.exec(value) ?? [];
        if (!key) throw new Error(`${name}: cannot convert header ${header} for Codex`);
        if (bearer && header === "Authorization") converted.bearer_token_env_var = key;
        else if (bearer) throw new Error(`${name}: cannot convert bearer header ${header} for Codex`);
        else (converted.env_http_headers ??= {})[header] = key;
      }
      return [name, converted];
    }),
  );
  return { mcpServers };
}

function manifestFor(path, manifest, extra) {
  if (HAND_WRITTEN.has(path)) return json(path, { ...read(path), version: manifest.version });
  const { name, displayName, version, description, author, homepage, license, keywords } = manifest;
  const shared = { name, version, description, author, homepage, repository: REPOSITORY, license, keywords };
  if (path.endsWith(CLAUDE)) return json(path, { ...shared, displayName, ...extra });
  const logo = manifest.logo && `./${manifest.logo.replace(/^\.\//, "")}`;
  json(path, { ...shared, ...extra, interface: { displayName, ...(logo && { logo }) } });
}

const titleCase = (category = "integrations") =>
  category.replaceAll("-", " ").replace(/\b(?!and\b)[a-z]/g, (letter) => letter.toUpperCase());

const claudeEntries = [];
const codexEntries = [];
const skipped = [];

for (const entry of read(".cursor-plugin/marketplace.json").plugins) {
  const { name } = entry;
  const source = entry.source.replace(/^\.\//, "");
  const manifest = read(`${source}/.cursor-plugin/plugin.json`);
  const description = DESCRIPTIONS[name] ?? entry.description;
  const mcp = servers(source);
  let claude = {};
  let codex = { skills: "./skills/" };

  if (source.startsWith("third_party/")) {
    const reason = blocked(name, manifest, mcp);
    if (reason) {
      skipped.push([name, "Both", reason]);
      continue;
    }
    claude = claudeServers(manifest, mcp);
    codex = codexServers(mcp);
    if (!codex) skipped.push([name, "Codex", "Its server address differs per account, and Codex cannot prompt for it."]);
    else if (has(`${source}/skills`)) codex = { skills: "./skills/", ...codex };
  } else if (has(`${source}/${HOOKS}`)) {
    claude = { hooks: `./${HOOKS}` };
    codex = { ...codex, hooks: `./${HOOKS}` };
  }

  manifestFor(`${source}/${CLAUDE}`, manifest, claude);
  claudeEntries.push({ name, source: `./${source}`, description });
  if (!codex) continue;
  manifestFor(`${source}/${CODEX}`, manifest, codex);
  codexEntries.push({
    name,
    source: { source: "local", path: `./${source}` },
    policy: { installation: "AVAILABLE", authentication: "ON_INSTALL" },
    category: titleCase(manifest.category),
  });
}

json(CLAUDE_MARKETPLACE, { ...read(CLAUDE_MARKETPLACE), plugins: claudeEntries });
json(CODEX_MARKETPLACE, { ...read(CODEX_MARKETPLACE), plugins: codexEntries });
outputs.set(
  SKIPPED,
  `# Plugins not in the Claude Code or Codex marketplace

Generated by \`scripts/generate-marketplace-manifests.mjs\`. Do not edit it by hand.

| Plugin | Missing from | Why |
| --- | --- | --- |
${skipped.map((row) => `| ${row.join(" | ")} |`).join("\n")}
`,
);

const stale = readdirSync(join(ROOT, "third_party"))
  .flatMap((name) => [`third_party/${name}/${CLAUDE}`, `third_party/${name}/${CODEX}`])
  .filter((path) => has(path) && !outputs.has(path));
const changed = [...outputs].filter(([path, text]) => !has(path) || readFileSync(join(ROOT, path), "utf8") !== text);

if (CHECK) {
  for (const path of [...changed.map(([path]) => path), ...stale]) console.error(`out of date: ${path}`);
  if (changed.length + stale.length) {
    console.error("Run node scripts/generate-marketplace-manifests.mjs and commit the result.");
    process.exit(1);
  }
} else {
  for (const path of stale) rmSync(dirname(join(ROOT, path)), { recursive: true });
  for (const [path, text] of changed) {
    mkdirSync(dirname(join(ROOT, path)), { recursive: true });
    writeFileSync(join(ROOT, path), text);
  }
}
console.log(`Claude Code: ${claudeEntries.length} plugins. Codex: ${codexEntries.length} plugins.`);
