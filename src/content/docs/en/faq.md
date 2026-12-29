---
title: "FAQ"
description: "Quick factual answers about API keys, overwrites, cross-OS migration, lost passwords, browser state, and local plugins."
lang: "en"
section: "docs"
order: 130
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "README.md, docs/known-issues/known-limits.md"
sourceHash: "v0.20.0"
---

## Are API keys included in backups?

**No** by default. Regular exports, scheduled backups, and auto-sync store key names only. Credentials are included only as scrypt + AES-256-GCM ciphertext when you explicitly enable **Export secrets**.

## Can importing overwrite my config silently?

No. Every import runs a zero-write dry run first, takes an automatic pre-import safety snapshot, asks you to resolve conflicts explicitly (**Keep current** / **Use backup**), and rolls back automatically on failure.

## Does it work across Windows, macOS, and Linux?

Yes. The import wizard detects dead absolute paths and offers batch prefix mapping. Keep the target DSH version equal to or newer than the source so session logs remain readable.

## Can a lost encryption password be recovered?

No. Passwords remain in memory only and are never written to disk or remote services, so recovery is impossible by design.

## Are browser-only UI states (like panel widths) migrated?

No. Browser `localStorage` state is intentionally excluded so restores never unexpectedly rearrange your UI. Disk-backed `ui-prefs.json` (such as last selected sync channel) migrates with the `self` section.

## Are local `link:` / `file:` plugins carried in exports?

Yes, via `npm pack` — skipped or falling back with a warning if a single plugin exceeds `100 MB` or `npm` is unavailable.

## Should I sync `$DSH_HOME` directly with a generic cloud drive?

No. The plugin relies on environment locks and WAL journals while running. Use the built-in four-channel sync (Git / WebDAV / S3 / Gist) rather than letting a background cloud drive mutate live DSH directories.
