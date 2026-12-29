---
title: "Remote Sync 2.0 & Conflict Workbench"
description: "Synchronize DSH configurations across four channels (Git with multi-host presets, WebDAV, S3-compatible, Gist) with a 3-way conflict workbench and undo ledger."
lang: "en"
section: "features"
order: 40
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/sync/, src/routes/sync-v2.ts, docs/known-issues/known-limits.md, CHANGELOG.md"
sourceHash: "v0.20.0"
---

Remote Sync keeps your DSH setup aligned across multiple machines. Sync 2.0 gives Git, WebDAV, and S3-compatible channels a unified `objects/` namespace and three-way merge semantics.

## Applicable Scenarios

- Keeping settings, providers, plugins, skills, and prompts synchronized between work and home computers.
- Tracking full history in a private Git repository (GitHub, GitCode, Gitee, GitLab, Bitbucket, or CNB).
- Using self-hosted WebDAV or S3-compatible object storage inside private networks.

## Four Channels at a Glance

| Channel | Namespace & Behavior | Credential Boundary |
| --- | --- | --- |
| **Git private repo** | Sync 2.0 `objects/`, v0.20.0 adds 5 host presets & private repo picker (`#261`), non-fast-forward protection, partial clone (`git >= 2.19`) | DSH credentials store only; Sync v2 never carries secrets |
| **WebDAV** | Sync 2.0 `objects/`, ETag `If-Match` / `If-None-Match` conditional writes (falls back if server omits ETag) | DSH credentials store only; Sync v2 never carries secrets |
| **Object storage (S3)** | Sync 2.0 `objects/`, supports AWS S3, Aliyun OSS (`x-oss-forbid-overwrite`), COS, MinIO, Kodo | DSH credentials store only; Sync v2 never carries secrets |
| **GitHub Gist** | Legacy v1 lightweight channel (no blob externalization, no conditional headers) | Optionally carries encrypted `~/.dsh/.credentials.yaml` |

## Conflict Workbench, Undo Ledger & Auto-Sync

- **Three-way conflict workbench**: Merges using `ancestorId` and section hashes, refusing to guess without an ancestor. Supports search, filtering, evidence inspection, and per-item/bulk decisions (Local wins / Remote wins / Delete both).
- **Undoable sync ledger**: Full `list` / `detail` / `diff` / `preview` / `apply` flow guarded by `planId` and HTTP 409 `plan-changed`, skipping `moved-on` files modified after sync.
- **Auto-Sync scheduler**: Independent per-channel config (`schemaVersion: 2`), 2-minute startup delay, file watcher + 5-minute remote poll. **Never carries credentials or `manual` opt-in sections.**

## Verified Limitations & Partial Boundaries

- **Partial Sync 2.0 UI**: The conflict workbench and undo ledger are shipped, whereas standalone Sync 2.0 **`diff` preview and single-object `restore` screens remain `Partial`** (backend routes are live; see upstream `known-limits.md` §31).
- **`64 MiB` single-object cap**: Sync 2.0 rejects single objects over `64 MiB` fail-closed. Streaming support is `Planned` and not yet shipped.
- **Cloud E2E testing boundary**: S3/OSS/COS/MinIO/Kodo dialects are covered by mock/contract tests rather than live cloud credentials in CI (`known-gaps.md` `G-31`).
- **Gist API limits**: GitHub Gist rejects conditional request headers with HTTP 400 and is not suited for large `sessions` archives.

## Related Documentation

- [Remote Sync Guide](/dsh-config-manager-website/en/docs/sync-guide/)
- [Troubleshooting](/dsh-config-manager-website/en/docs/troubleshooting/)
