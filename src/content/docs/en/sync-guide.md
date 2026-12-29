---
title: "Remote Sync Guide"
description: "Configure Git, WebDAV, S3-compatible, or GitHub Gist sync channels, section opt-in tiers, conflict workbench, and auto-sync."
lang: "en"
section: "docs"
order: 90
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/sync/, src/schema/section-registry.ts, docs/architecture/sync.md, CHANGELOG.md"
sourceHash: "v0.20.0"
---

Open **Sync** to configure any of the four channels independently. Selection rules, auto-sync schedules, and credential slots are isolated per channel (`schemaVersion: 2`).

## Channel Comparison

| Channel | Endpoint Settings | Credential Slot (DSH Store Only) | Notes & Limits |
| --- | --- | --- | --- |
| **Git private repo** | `repoUrl` (presets for GitHub, GitCode, Gitee, GitLab, Bitbucket, CNB) | `DSH_CONFIG_MANAGER_SYNC_TOKEN` | v0.20.0 adds multi-host private repo picker (`#261`), non-fast-forward conflict protection, optional partial clone |
| **WebDAV** | `webdav.url` + `username` | `DSH_CONFIG_MANAGER_SYNC_WEBDAV_PASSWORD` | Sync 2.0 `objects/` namespace with ETag conditional writes |
| **Object storage (S3)** | endpoint / region / bucket / prefix / AccessKey ID | Channel-specific AccessKey Secret slot | AWS S3, Aliyun OSS, Tencent COS, MinIO, Qiniu Kodo dialects |
| **GitHub Gist** | gist id / API base / file prefix | Channel-specific Gist token slot | Legacy v1; no blob externalization, no conditional headers; optional encrypted `~/.dsh/.credentials.yaml` |

## Section Opt-In Tiers (20 Sections)

- **Portable (default)**: `settings`, `ui`, `providers`, `plugins`, `prompts`, `skills`, `agentPresets`, `agentInstructions`, `self`.
- **Opt-in & auto-sync eligible (`auto`)**: `mcp`, `sharedAgents`.
- **Manual opt-in only (`manual`)**: `workspaces`, `sessions`, `pluginData`, `pluginAssets`, `customData` (never carried by auto-sync).
- **Excluded from sync (`off`)**: `pluginFiles`, `credentialsStatus`, `secrets`, `attachments`.

## Conflict Workbench & Undo Ledger

- Unresolved conflicts open the three-way evidence workbench (**Local wins** / **Remote wins** / **Delete both**).
- Committed sync transactions appear under undoable sync operations with `planId` and HTTP `409` drift protection.
- **Verified boundaries**: Sync 2.0 caps single objects at `64 MiB` (streaming is `Planned`); standalone `diff` and single-object `restore` UI screens remain `Partial`.

## Proxy Configuration

Outbound `fetch()` and WebDAV honor `HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY` automatically. Set `DSH_CONFIG_MANAGER_PROXY=off` to bypass proxies.
