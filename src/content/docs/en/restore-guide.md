---
title: "Restore & Rollback Guide"
description: "Safely restore pre-import snapshots from the UI or offline CLI with WAL journaling, planFingerprint checks, and auto-rollback."
lang: "en"
section: "docs"
order: 60
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/core/restore.ts, src/core/restore-wal.ts, src/core/restore-resume.ts, docs/architecture/backup-restore.md"
sourceHash: "v0.20.0"
---

Every import creates an automatic safety snapshot beforehand. If an import fails or is interrupted, compensation rollback and snapshot restore return your environment to a known state.

## Option A: Restore in DSH UI

1. Open **Artifact library** and filter by **Local snapshots**.
2. Select a snapshot and inspect the zero-write diff preview (`dryRun=true`).
3. Confirm the restore, then restart DSH if plugins or MCP entries changed.

## Option B: Offline CLI Restore

**Stop DSH completely** before running a restore offline:

```bash
dcm snapshots
dcm restore --id <snapshot-id> --dry-run
dcm restore --id <snapshot-id>
```

CLI restore strictly enforces `SAFE MODE → environment lock → DSH stopped` with no `--force` bypass.

## How Restore Stays Safe

- **`planFingerprint` guard**: If disk state changes between preview and apply, the server rejects execution with HTTP `409 plan-changed`.
- **Write-ahead journal (WAL)**: Logs planned target fingerprints before the first write and writes `pre-restore/` safety copies before overwriting or removing files.
- **Crash-resume proof**: After interruption, restore resumes only when every target matches either `beforeFp` or `afterFp`; otherwise it stops with `423 transaction-recovery-required`.
- **External uninstall caution**: Plugin removals are non-self-verifiable and always flag `needs-attention` if interrupted.

## Limitations

- **Credential values cannot be rolled back**: DSH does not expose stored secret plaintext, so snapshots cannot restore previous API key values.
- **Hardlink boundary**: `realpath` fences block symlinks and junctions, not same-volume hardlinks.
