---
title: "Offline Rescue CLI & Console"
description: "Complete reference for all 11 standalone dcm commands and the loopback-only offline rescue web console (dcm web)."
lang: "en"
section: "docs"
order: 100
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/cli/help.ts, src/cli/index.ts, src/cli/web/server.ts"
sourceHash: "v0.20.0"
---

The standalone CLI (`dsh-config-manager` or `dcm`) has zero `@deepseek-ai/*` runtime dependencies and works independently when DSH cannot start.

## Global Installation

```bash
npm install -g dsh-config-manager@latest --omit=peer
```

## All 11 Commands (`src/cli/help.ts`)

| Command | Category | Purpose |
| --- | --- | --- |
| `dcm web` | Rescue UI | Start the loopback-only (`127.0.0.1`) rescue console (one-time token → HttpOnly cookie) |
| `dcm snapshots` | Read-only | List local pre-import safety snapshots |
| `dcm doctor [<package.json>] [--json]` | Read-only | Validate plugin `dsh.dataDirs` declarations (omitted in upstream README table) |
| `dcm verify [<file\|path>] [--json]` | Read-only | Verify backup ZIP checksums (`OK` / `CORRUPT` / `MISSING`) |
| `dcm sessions list \| doctor \| repair [--fix]` | Inspect/Repair | List, diagnose, or relocate/deduplicate session directories (`repair` is report-only by default) |
| `dcm backup [--sections ...] [--dry-run]` | Backup | Offline file-level backup with automatic self-check |
| `dcm import --from <source> [--dry-run]` | Migrate | Convert configs & chat history from 30 AI agents into Bundle v1 ZIP |
| `dcm restore [--id <id>] [--dry-run]` | Repair | Preview or restore a pre-import safety snapshot offline |
| `dcm recover-stale-lock` | Repair | Reclaim a leftover lock only when the holder process is confirmed dead |
| `dcm reinstall [--dry-run] [--yes]` | Dangerous | Reinstall `@deepseek-ai/dsh` across platforms (saves `.reinstall-backup`) |
| `dcm help [command]` | Help | Show command overview or detailed help |

## Common Flags & Write Gates

- Path flags: `--data-dir <dir>`, `--data-root <dir>` (plus `--home <dir>` on `web` and `sessions`).
- Destructive commands enforce `SAFE MODE → environment lock → DSH stopped` with **no `--force` bypass**.
- `dcm web` auto-exits after 30 minutes idle by default (`--idle-timeout 0` disables) and serves `CSP default-src none`.
