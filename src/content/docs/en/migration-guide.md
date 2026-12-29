---
title: "Migration & Agent Import Guide"
description: "Migrate across Windows, macOS, and Linux with path prefix mapping, or import configs and chat history from 30 AI agents."
lang: "en"
section: "docs"
order: 80
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/foreign/registry.ts, src/cli/import-source.ts, docs/contracts/compat-matrix.md, CHANGELOG.md"
sourceHash: "v0.20.0"
---

Always check DSH version compatibility and run a zero-write preview before applying cross-OS or third-party agent migrations.

## Cross-OS Migration (Windows ↔ macOS / Linux)

1. Run **Export ZIP** on the source machine (enable encryption if carrying API keys).
2. Open **Import** on the target machine and upload the archive.
3. Review automatically detected dead absolute paths and apply **batch prefix mapping** (for example, `C:\Users\alice\` → `/Users/bob/`).
4. Resolve conflicts, apply, and restart DSH if plugins or MCP servers changed.

> **DSH 0.4.0+ note (v0.20.0 `#260`)**: Workspace exports resolve main directories from the new layout, and orphaned workspaces warn and skip instead of aborting the backup.

## Importing from 30 AI Agents

Use **Home → Import from another agent** (or `⌘K`), or convert offline via CLI first:

```bash
dcm import --from claude-code --dry-run
dcm import --from cursor --out ./cursor-bundle.zip
```

All **30 supported source IDs** (29 include chat history and workspaces; Copilot migrates configuration only):

`claude-code`, `hermes`, `cursor`, `codex`, `copilot`, `antigravity`, `gemini`, `reasonix`, `opencode`, `mimocode`, `zcode`, `grokbuild`, `openclaw`, `pi`, `kimi`, `kilocode`, `qoder`, `chatgpt`, `workbuddy`, `qwen`, `continue`, `cline`, `goose`, `dsh4`, `zed`, `crush`, `teleagent`, `trae`, `vibe`, `dsh`.

Generated bundles enter the regular preview, conflict, and snapshot import wizard, and **never read secret values**.

## Session Format Version Compatibility

Session log formats are **unidirectionally compatible**: newer DSH builds read older logs, while older builds silently skip newer logs. Upgrade the target DSH before migrating sessions.
