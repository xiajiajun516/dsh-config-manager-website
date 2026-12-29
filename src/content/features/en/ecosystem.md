---
title: "Profiles, Marketplace, Space & Agent Tools"
description: "Manage isolated DSH profiles, browse or publish shared configurations, reclaim plugin disk space, and call 9 verified Agent model tools."
lang: "en"
section: "features"
order: 60
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/profiles/, src/market/, docs/contracts/disk-delete-api-v1.md, src/core/model-tools.ts"
sourceHash: "v0.20.0"
---

Beyond backup, migration, and sync, DSH Config Manager includes four integrated tools for managing environments and automating configuration operations.

## Profiles Management

Open **Environment → Profiles** (`src/profiles/`, 8 modules):

- Manages `$DSH_HOME/profiles/<name>` directly: list, create from templates, copy, rename, and delete.
- **Launch and stop** independent web instances with heartbeat deduplication.
- **Limitation**: `desktop` is reserved exclusively by the Electron app and rejects mutations or launch attempts with `managedProfile`.

## Configuration Marketplace

Open from the **Artifact library** footer (**Browse market / Publish to market**) or `⌘K` (`src/market/`):

- Browse official and community configurations with persistent supply-chain warnings and anonymous GitHub star counts.
- Shows impact previews and per-item selection before installing; publishes via GitHub device flow with automated index PRs.

## Space (Disk Usage & Deletion)

Open **Environment → Space** (contract `docs/contracts/disk-delete-api-v1.md`):

- Lists all plugin storage across a 14-zone allowlist (rewind points, exports, sync working copies, caches).
- Offers one-click selection of rebuildable caches; deletions require `planId` preview and explicit confirmation (active environment locks cannot be deleted).

## Agent Model Tools (9 Verified)

`src/core/model-tools.ts` registers **9** tools inside DSH sessions (upstream README still lists an outdated count of 5):

- Read-only: `config_list_snapshots`, `config_sync_pull`, `config_sync_preview`, `config_import_plan`
- Mutating (`planId` three-step confirmation inside mutation lock): `config_backup`, `config_restore`, `config_sync_push`, `config_sync_apply`, `config_import_apply`

## Security Boundaries

- Model tools strictly reject `includeSecrets: true` and permanently exclude `sessions` sync.
- Snapshot deletion, disk cleanup, profile launch/stop, marketplace publishing, and clearing SAFE MODE are permanently closed to Agents.

## Related Documentation

- [Agent Model Tools (9)](/dsh-config-manager-website/en/developers/agent-tools/)
- [Plugin Integration (`dsh.dataDirs`)](/dsh-config-manager-website/en/developers/extensions-and-plugins/)
