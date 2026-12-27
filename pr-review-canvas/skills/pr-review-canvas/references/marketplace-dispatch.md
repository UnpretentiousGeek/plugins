# Marketplace dispatch

These instructions apply on Codex and Claude Code. Cursor uses the original skill instructions. Apply the host's delegation and approval rules before launching a worker.

These hosts have no Cursor Canvas and no `~/.cursor/skills-cursor/canvas/` files. Skip that prerequisite and build a web page with the same content and structure:

- Write one self-contained HTML file with inline CSS and JavaScript. Save it outside tracked files unless the user names a path.
- Replace canvas components with plain HTML: sections and tables, `<details>` for collapsed parts, `<pre>` for code and diffs, and inline SVG for diagrams.
- Escape all source text before placing it in the page. Diffs and documents often contain HTML.
- If the host has a tool for showing or publishing pages, show the file with it. Publish it anywhere others can open it only when the user asks. Otherwise, give the user the file path.
