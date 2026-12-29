---
title: "Agent Model Tools (9)"
description: "Complete reference for all 9 verified model tools registered in src/core/model-tools.ts, planId confirmation, and hard boundaries."
lang: "en"
section: "developers"
order: 60
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/core/model-tools.ts, docs/architecture/agent-tools.md"
sourceHash: "v0.20.0"
---

When the optional `tools` service is present (read safely via `ctx.get('tools')`), DSH Config Manager registers **9** model tools (upstream README still carries an outdated count of 5).

## All 9 Registered Tools

| Tool Name | Access | Behavior & Gate |
| --- | --- | --- |
| `config_backup` | Write | Exports ZIP archive to exports dir under mutation lock; hardcodes `includeSecrets: false`. |
| `config_list_snapshots` | Read-only | Lists local rollback snapshots (`isConcurrencySafe: () => true`). |
| `config_restore` | Write | Previews or restores a snapshot; apply requires `planId` from preview, recomputed inside lock. |
| `config_sync_push` | Write | Manual sync push; rejects `includeSecrets: true` with `include-secrets-forbidden`; reads passwords from DSH credential slots first. |
| `config_sync_pull` | Read-only | Zero-write remote diff preview. |
| `config_sync_preview` | Read-only | Three-way merge preview returning `planId`; excludes `sessions` and omits full three-way plaintext diffs. |
| `config_sync_apply` | Write | Applies merge using required `planId` recomputed inside lock. |
| `config_import_plan` | Read-only | Zero-write import plan for archives inside controlled roots; rejects encrypted archives with `encrypted-archive`. |
| `config_import_apply` | Write | Applies import with `confirm: true` + `planId`; rejects `secretInputs` and plaintext passwords. |

Failures always return structured `{ ok: false, code, message, retryable, nextAction }` objects so models can recover deterministically.

## Three Hard Boundaries

1. **Zero secrets uploaded**: `includeSecrets: false` is enforced unconditionally.
2. **Passwords read from credential slots**: Prevents plaintext secrets from entering conversation history.
3. **Preview/apply fingerprint match**: In-memory handle store (30-minute TTL, cap 8 entries) stores replay metadata only — never secrets or plaintext configs.

## Permanently Excluded from Agent Access

- Self-updating plugin execution
- Disk cleanup, snapshot deletion, or backup file deletion
- `sessions` sync or session export
- Secret plaintext sections
- Native path browsing, profile launch/stop, marketplace publishing, and clearing SAFE MODE
