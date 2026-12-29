---
title: "Basic Usage"
description: "Navigate the four top-level pages (Home, Artifact library, Sync, Environment), the ⌘K command palette, and flow panels."
lang: "en"
section: "docs"
order: 40
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "README.md, assets/README.md"
sourceHash: "v0.20.0"
---

After restarting DSH, open **Settings → Backup & Migration** to work inside the four-page workbench.

## Four Top-Level Pages

### Home

Displays the status bar (backup count, snapshots, schedule, and sync state), quick toolbar buttons (**Back up now**, **Export ZIP**, **Import**, **Import from another agent**), and recent activity.

### Artifact Library

Browse and filter local pre-import safety snapshots and exported ZIP files by source, filename, note, or snapshot ID. The footer offers **Export**, **Import from file**, **Browse market**, and **Publish to market**.

### Sync

Displays the four channel cards (Git private repo, WebDAV, S3-compatible object storage, and GitHub Gist), along with data location details, the conflict workbench, and the undoable sync ledger.

### Environment

Organized into three sub-views:

- **Health**: Layout repair, session health checks, workspace + session rollback ledger, and rescue mode.
- **Profiles**: Manage `$DSH_HOME/profiles/<name>` — create, rename, delete, launch, and stop independent web instances.
- **Space**: Inspect all plugin disk usage with one-click rebuildable cache selection and explicit deletion.

## Command Palette & Quick Menu

Use **⌘K (Ctrl+K)** in the top-right corner to jump straight to export, import, foreign-agent migration, marketplace, and diagnostic actions.

## Good Habits

- Always **restart DSH** after importing plugins or MCP entries.
- Click **Back up now** before testing major upgrades or third-party plugins.
- Note that browser-only UI preferences (such as `localStorage` panel widths) are intentionally not migrated.
