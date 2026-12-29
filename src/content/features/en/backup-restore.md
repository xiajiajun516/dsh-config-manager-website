---
title: "Backup, Snapshots & Auto-Rollback"
description: "Portable backups across 20 configuration sections, GFS scheduled backups, pre-import snapshots, and WAL-journaled restore."
lang: "en"
section: "features"
order: 10
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/core/exporter.ts, src/core/backup.ts, src/core/restore.ts, src/core/restore-wal.ts, src/schema/section-registry.ts"
sourceHash: "v0.20.0"
---

Backup and recovery form the safety foundation of DSH Config Manager. Every mutating workflow creates a verifiable recovery point before touching your configuration.

## Applicable Scenarios

- Creating a local safety point before upgrading DSH, adding plugins, or editing MCP entries.
- Running unattended scheduled backups (secrets never included).
- Restoring your complete workspace on a fresh machine or after a failure.

## Core Capabilities

### Portable Backups Across 20 Sections

The exporter reads all **20 registered configuration sections** defined in `src/schema/section-registry.ts`: `settings`, `ui`, `providers`, `plugins`, `mcp`, `prompts`, `skills`, `agentPresets`, `agentInstructions`, `workspaces`, `pluginFiles`, `credentialsStatus`, `secrets`, `sessions`, `self`, `pluginData`, `pluginAssets`, `attachments`, `sharedAgents`, and `customData`. Every bundle includes a SHA-256 `checksums.json` manifest.

### Scheduled Backups (GFS Retention)

Configure automated backups on `6h / 12h / 24h / 7d` intervals or weekly schedules with GFS retention tiers. Scheduled backups always run with `includeSecrets: false`.

### Pre-Import Safety Snapshots & WAL Restore

Imports automatically call `createSnapshot()` before applying changes and record a write-ahead journal (`src/core/restore-wal.ts`) before the first file mutation. Restore supports zero-write `dryRun` previews with `planFingerprint` verification; after a crash, it resumes only when every target is provably safe, otherwise requiring manual reconciliation in SAFE MODE.

## CLI Usage

```bash
dcm snapshots
dcm restore --dry-run
dcm verify
```

## Limitations & Precautions

- **Credential values cannot be read back**: DSH does not expose stored secret plaintext. Default backups store key names only; use opt-in encrypted archives to migrate credentials.
- **Restart required for plugin changes**: Installing or removing plugins/MCP entries takes effect after restarting DSH.
- **Offline CLI scope**: `dcm backup` runs without `HostContext` and collects the file-level subset (matching host safety rules by skipping symlinks and Windows junctions with warnings).
