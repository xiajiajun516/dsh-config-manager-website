# Content Structure & Information Architecture

> Defines the **locked** top-level navigation, content collection directories, and canonical route slugs for `dsh-config-manager-website`.
> **Rule**: Adding, removing, or renaming top-level categories requires updating this file, [`architecture/DIRECTORY-STRUCTURE.md`](../architecture/DIRECTORY-STRUCTURE.md), and automated checks per [`.governance/CHANGE-POLICY.md`](../.governance/CHANGE-POLICY.md).

## 1. Fixed Top-Level Navigation (6 Items)

Both `/zh-cn/` and `/en/` expose the exact same navigation structure:

| # | EN Label | ZH Label | Route Pattern | Purpose |
| --- | --- | --- | --- | --- |
| 1 | Home | 首页 | `/<lang>/` | Product positioning, value, highlights, real screenshots, install, stats, CTA |
| 2 | Features | 功能 | `/<lang>/features/` | Verified implemented capabilities (confirmed in Phase 1 audit) |
| 3 | Docs | 文档 | `/<lang>/docs/` | End-user guides: install, quick start, workflows, troubleshooting, FAQ |
| 4 | Developers | 开发者 | `/<lang>/developers/` | Architecture, contracts, CLI/Agent tools, contributing, testing, release |
| 5 | Changelog | 更新日志 | `/<lang>/changelog/` | Synced GitHub Releases history with original release links |
| 6 | Community | 社区 | `/<lang>/community/` | Verified GitHub Repository, Issues, Discussions, Security Advisories, Contributing |

Header utilities (right side): **Search (`⌘K` / `Ctrl+K`)**, **Language Switch (`中文 / EN`)**, **Theme Toggle (`System / Light / Dark`)**, **GitHub Repo Link**.

## 2. Content Collections Layout

All long-form pages live under `src/content/` mirrored 1:1 between `zh-cn/` and `en/`:

```text
src/content/
├── features/
│   ├── zh-cn/
│   └── en/
├── docs/
│   ├── zh-cn/
│   └── en/
└── developers/
    ├── zh-cn/
    └── en/
```

Standalone Astro page routes (non-collection, using shared layouts and `src/i18n/ui.ts`):
- `src/pages/index.astro` — Root language detector & redirector (`/`).
- `src/pages/[lang]/index.astro` — Homepage.
- `src/pages/[lang]/features/index.astro` — Features overview index.
- `src/pages/[lang]/changelog/index.astro` — Changelog release index (`/<lang>/changelog/`): every release with version, date, summary, key updates and links to its detail page.
- `src/pages/[lang]/changelog/[tag].astro` — Per-release static detail page (`/<lang>/changelog/<tag>/`, 30 per locale generated from `src/data/releases.json`, full sanitized body).
- `src/pages/[lang]/community.astro` — Community Hub page.
- `src/pages/404.astro` — Bilingual-friendly 404 page respecting base path.

## 3. Canonical Slug Map

> **Important**: Final feature and developer API pages are gated by the Phase 1 audit (`audit/feature-matrix.md`). Only **`Implemented`** capabilities receive feature detail pages.

### 3.1 `features/` Collection
- `backup-restore.md` — Backup, Pre-Import Snapshots, Scheduled Backups (GFS), Snapshot Restore & Auto-Rollback
- `export-import.md` — Portable ZIP Export, Dry-Run Preview, Path Auto-Mapping, Encryption & Custom Data
- `migration.md` — Cross-OS Migration & 30 Foreign AI Agents Import
- `sync.md` — Remote Sync 2.0 (Git / WebDAV / S3 / Gist), Conflict Workbench & Version Restore
- `rewind-rescue.md` — Conversation Rewind (`↺`), SAFE MODE & Offline Rescue CLI / Console
- `ecosystem.md` — Profiles, Configuration Marketplace, Space Cleanup & Agent Tools

*(If Phase 1 audit identifies any sub-feature warranting a split or status downgrade, this list will be updated in Phase 2 via `CHANGE-POLICY.md`.)*

### 3.2 `docs/` Collection (User Documentation)
- `introduction.md`
- `installation.md`
- `quick-start.md`
- `basic-usage.md`
- `backup-guide.md`
- `restore-guide.md`
- `import-export-guide.md`
- `migration-guide.md`
- `sync-guide.md`
- `offline-cli-guide.md`
- `security-guide.md`
- `troubleshooting.md`
- `faq.md`

### 3.3 `developers/` Collection (Developer Portal)
- `architecture-overview.md`
- `project-structure.md`
- `development-setup.md`
- `contributing.md`
- `contracts-and-formats.md` — Links and summarizes verified `bundle-format-v1`, `sync-channel-v1`, `dsh.dataDirs`, compat matrix
- `agent-tools.md` — Verified model tools & hard security boundaries
- `extensions-and-plugins.md` — How plugins integrate via `dsh.dataDirs` & custom data rules (no fabricated plugin APIs)
- `testing-guide.md`
- `release-process.md`

## 4. Verification Rules

- Every route in `features/`, `docs/`, and `developers/` must exist in **both** `zh-cn/` and `en/`.
- Every release in `src/data/releases.json` must have a detail page in **both** `zh-cn/` and `en/` under `/<lang>/changelog/<tag>/`, and the Changelog index must link to it in both locales.
- Orphan markdown files outside the three collections or approved governance directories are prohibited.
- Enforced by Astro Content Collections config + `scripts/guards/check-bilingual-parity.mjs`.
