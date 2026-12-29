---
title: "Backup & Schedule Guide"
description: "Configure manual ZIP backups, choose across 20 sections, schedule GFS backups, and verify archives with the offline CLI."
lang: "en"
section: "docs"
order: 50
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/core/exporter.ts, src/sync/backup-scheduler.ts, src/sync/retention-policy.ts, src/cli/help.ts"
sourceHash: "v0.20.0"
---

DSH Config Manager provides four complementary backup mechanisms: manual exports, automatic pre-import snapshots, scheduled GFS backups, and offline CLI backups.

## Manual Backups & Exports

1. Click **Export ZIP** (or **Back up now**) on **Home**.
2. Keep the recommended portable sections or customize per unit across all 20 registered sections.
3. Optionally specify a filename and note (notes are stored in `<dataDir>/exports/.backup-notes.json`).
4. Archives are written to `$DSH_HOME/dsh-config-manager/exports/` with a SHA-256 `checksums.json`.

## Scheduled Backups (GFS Retention)

Pick `6h`, `12h`, `24h`, `7d`, or a custom weekly time:

- Delayed **2 minutes** after host startup to avoid slowing plugin activation.
- Uses GFS retention tiers (`keepDays` / `keepLast` / `keepMonthly` / `keepYearly`) to prune older archives.
- **Security invariant**: Scheduled backups always run with `includeSecrets: false` and remain unencrypted.

## Offline CLI Backup & Verification

When DSH is stopped or cannot launch, run file-level backups and verify integrity directly:

```bash
dcm backup --dry-run
dcm backup --sections skills,agentPresets,agentInstructions,self,pluginFiles
dcm verify
```

`dcm verify` reports `OK`, `CORRUPT`, or `MISSING` for a file or the entire exports folder (supports `--json`) and exits non-zero on failure.

## Notes

- Offline `dcm backup` skips symlinks and Windows junctions with warnings, matching host export safety rules (`v0.19.3`).
- To capture plugin data using `absolute` roots or `envOverrides`, run export inside the DSH UI.
