# Bilingual Content & UI Dictionary Map

> **Phase 2 Deliverable** · **Enforced by**: `scripts/guards/check-bilingual-parity.mjs` + TypeScript strict `Record<UiKey, string>`
> Every public route exists 1:1 in Simplified Chinese (`zh-cn`) and English (`en`) using identical slugs, matching `sourceHash` (`v0.20.0`), and verified upstream `sourceRef` evidence.

## 1. Complete 62-Pair Page Mapping

The 62 symmetric pairs consist of the 32 content/hub pairs below plus 30 Changelog release-detail pairs (`/<lang>/changelog/<tag>/`) generated from `src/data/releases.json`.

### 1.1 Hub & Special Pages (4 Pairs)

| # | Route Key | ZH-CN Title | EN Title | Primary Source of Truth |
| ---: | --- | --- | --- | --- |
| 1 | `home` | DSH Config Manager — DeepSeek Harness 备份、迁移与同步 | DSH Config Manager — Backup, Migration & Sync for DSH | `README*.md`, `audit/project-audit.md`, `src/data/github.json` |
| 2 | `features` | 核心功能 | Features | `audit/feature-matrix.md` |
| 3 | `changelog` | 更新日志 | Changelog | `src/data/releases.json` (GitHub Releases) |
| 4 | `community` | 社区与支持 | Community | Verified GitHub URLs (Repo, Issues, Discussions, Security), verified Discord invite (`https://discord.gg/bQRM3YVTKw`), and voluntary author support (`GitHub Sponsors` + WeChat QR) per `ADR-016` |

### 1.2 Features Collection (6 Pairs — `src/content/features/{zh-cn,en}/<slug>.md`)

| Order | Slug | ZH-CN Title | EN Title | Status | Upstream `sourceRef` |
| ---: | --- | --- | --- | --- | --- |
| 10 | `backup-restore` | 备份、快照与自动回滚 | Backup, Snapshots & Auto-Rollback | `implemented` | `src/core/exporter.ts, src/core/backup.ts, src/core/restore.ts, src/sync/backup-scheduler.ts` |
| 20 | `export-import` | 导出、导入与加密预览 | Export, Import & Encrypted Preview | `implemented` | `src/core/analyzer.ts, src/security/encryption.ts, src/adapters/plugin-data.ts` |
| 30 | `migration` | 跨机迁移与 30 款 AI Agent 导入 | Cross-OS Migration & 30 AI Agent Imports | `implemented` | `src/foreign/registry.ts, src/foreign/truth-table.ts, src/adapters/workspaces.ts` |
| 40 | `sync` | 远程同步 2.0 与冲突工作台 | Remote Sync 2.0 & Conflict Workbench | `implemented` *(with `Partial` note on v2 diff/restore UI)* | `src/sync/, src/routes/sync-v2.ts, docs/known-issues/known-limits.md` |
| 50 | `rewind-rescue` | 对话回退与离线救急台 | Conversation Rewind & Offline Rescue | `implemented` | `src/core/rollback-point.ts, src/core/recovery-orchestrator.ts, src/cli/help.ts, src/cli/web/server.ts` |
| 60 | `ecosystem` | 档案、配置市场、空间与 Agent 工具 | Profiles, Marketplace, Space & Agent Tools | `implemented` | `src/profiles/, src/market/, docs/contracts/disk-delete-api-v1.md, src/core/model-tools.ts` |

### 1.3 Docs Collection (13 Pairs — `src/content/docs/{zh-cn,en}/<slug>.md`)

| Order | Slug | ZH-CN Title | EN Title | Status | Upstream `sourceRef` |
| ---: | --- | --- | --- | --- | --- |
| 10 | `introduction` | 产品简介 | Introduction | `implemented` | `README*.md, audit/project-audit.md` |
| 20 | `installation` | 安装指南 | Installation | `implemented` | `README*.md, package.json` |
| 30 | `quick-start` | 3 分钟快速上手 | Quick Start | `implemented` | `README*.md, assets/quick-start-*.svg` |
| 40 | `basic-usage` | 基础使用 | Basic Usage | `implemented` | `README*.md, assets/README.md` |
| 50 | `backup-guide` | 备份与定时策略指南 | Backup & Schedule Guide | `implemented` | `src/core/exporter.ts, src/sync/backup-scheduler.ts` |
| 60 | `restore-guide` | 快照恢复与回滚指南 | Restore & Rollback Guide | `implemented` | `src/core/restore.ts, docs/architecture/backup-restore.md` |
| 70 | `import-export-guide` | 导入导出与加密指南 | Import & Export Guide | `implemented` | `src/core/analyzer.ts, src/security/encryption.ts, CHANGELOG.md` |
| 80 | `migration-guide` | 跨机与外部 Agent 迁移指南 | Migration & Agent Import Guide | `implemented` | `src/foreign/registry.ts, src/cli/import-source.ts` |
| 90 | `sync-guide` | 四通道远程同步指南 | Remote Sync Guide | `implemented` | `src/sync/, docs/architecture/sync.md, CHANGELOG.md` |
| 100 | `offline-cli-guide` | 离线救援 CLI 与救急台 | Offline Rescue CLI & Console | `implemented` | `src/cli/help.ts, src/cli/web/server.ts` (**all 11 commands incl. `doctor`**) |
| 110 | `security-guide` | 安全模型与凭据边界 | Security & Credential Boundaries | `implemented` | `SECURITY.md, src/security/, docs/known-issues/known-limits.md` |
| 120 | `troubleshooting` | 故障排查 | Troubleshooting | `implemented` | `docs/known-issues/known-limits.md, audit/technical-findings.md` |
| 130 | `faq` | 常见问题 | FAQ | `implemented` | `README*.md, audit/technical-findings.md` |

### 1.4 Developers Collection (9 Pairs — `src/content/developers/{zh-cn,en}/<slug>.md`)

| Order | Slug | ZH-CN Title | EN Title | Status | Upstream `sourceRef` |
| ---: | --- | --- | --- | --- | --- |
| 10 | `architecture-overview` | 架构总览 | Architecture Overview | `implemented` | `docs/architecture/core.md, DEVELOPERS.md` |
| 20 | `project-structure` | 目录与模块结构 | Project Structure | `implemented` | `audit/project-audit.md` (verified `2026-12-29` counts) |
| 30 | `development-setup` | 本地开发环境 | Development Setup | `implemented` | `DEVELOPERS.md, package.json` (`--legacy-peer-deps`, Node 22/24) |
| 40 | `contributing` | 贡献指南 | Contribution Guide | `implemented` | `docs/contributing/pr-workflow.md, .github/ISSUE_TEMPLATE/` |
| 50 | `contracts-and-formats` | 数据契约与兼容矩阵 | Contracts & Formats | `implemented` | `docs/contracts/, src/schema/section-registry.ts` (**20 sections**, `dsh >=0.1.0-rc.6 <0.5.0-0`) |
| 60 | `agent-tools` | Agent 模型工具（9 个） | Agent Model Tools (9) | `implemented` | `src/core/model-tools.ts, docs/architecture/agent-tools.md` *(fixes README drift)* |
| 70 | `extensions-and-plugins` | 插件数据集成（`dsh.dataDirs`） | Plugin Integration (`dsh.dataDirs`) | `implemented` | `xiajiajun516/dsh-data-dirs, CHANGELOG.md, src/adapters/plugin-data.ts` |
| 80 | `testing-guide` | 测试与质量门禁 | Testing & Quality Gates | `implemented` | `package.json, .github/workflows/ci.yml` (906 test files: 901 TS + 5 `.mjs`) |
| 90 | `release-process` | 发布与版本流程 | Release Process | `implemented` | `DEVELOPERS.md, .github/workflows/publish.yml` (OIDC + CHANGELOG gate) |

### 1.5 Changelog Release Detail Pages (30 Pairs — generated from `src/data/releases.json`)

Each release tag has a 1:1 localized pair at `zh-cn/changelog/<tag>/` ↔ `en/changelog/<tag>/` with the full sanitized release body, `hreflang` trio, canonical URL, Open Graph metadata and Pagefind indexing. The index pages `/<lang>/changelog/` link to all 30 details and show version, date, localized summary and key updates.

Index summaries and key updates are curated per locale in `src/data/release-summaries.json` (separate from the unmodified upstream `releases.json` bodies); both locales must cover the same tags with equal highlight counts, and English digests must not contain Chinese text. See [`docs/RELEASE-SUMMARIES.md`](RELEASE-SUMMARIES.md).

Tags (newest first, synced `2026-12-29`): `v0.20.0`, `v0.19.3`, `v0.19.2`, `v0.19.1`, `v0.19.0`, `v0.18.1`, `v0.18.0`, `v0.17.0`, `v0.16.0`, `v0.15.0`, `v0.13.0`, `v0.12.0`, `v0.11.0`, `v0.10.0`, `v0.9.0`, `v0.8.2`, `v0.8.1`, `v0.8.0`, `v0.7.0`, `v0.6.0`, `v0.5.0`, `v0.4.3`, `v0.4.2`, `v0.4.1`, `v0.4.0`, `v0.3.1`, `v0.3.0`, `v0.2.4`, `v0.2.3`, `v0.2.2`.

## 2. Explicit Upstream Truth Corrections Reflected in Content

- **Agent tools**: Document all **9** tools (`config_backup`, `config_list_snapshots`, `config_restore`, `config_sync_push`, `config_sync_pull`, `config_sync_preview`, `config_sync_apply`, `config_import_plan`, `config_import_apply`) — NOT README's stale "5 model tools".
- **CLI commands**: Document all **11** commands (`web`, `snapshots`, `verify`, `doctor`, `backup`, `import`, `restore`, `sessions`, `recover-stale-lock`, `reinstall`, `help`).
- **Config sections**: Document all **20** sections from `src/schema/section-registry.ts`.
- **Sync 2.0 boundaries**: Clearly state `conflict` workbench & `undo` ledger are shipped, while standalone `diff`/`restore` UI screens remain `Partial` and single objects cap at `64 MiB` (streaming is `Planned`).
- **Omitted metrics/links**: Zero npm download counts; only verified Discord invite `https://discord.gg/bQRM3YVTKw` per `ADR-016` (all unverified Discord links remain blocked).

## 3. UI Dictionary Namespace Contract (`src/i18n/ui.ts`)

Both `ui['zh-cn']` and `ui['en']` MUST export **identical flat key sets** (type-checked via `satisfies Record<UiKey, string>` and verified by `scripts/guards/check-bilingual-parity.mjs`):

| Namespace | Example Keys | Purpose |
| --- | --- | --- |
| `meta.*` | `meta.siteName`, `meta.tagline`, `meta.defaultDesc` | SEO defaults & titles |
| `nav.*` | `nav.home`, `nav.features`, `nav.docs`, `nav.developers`, `nav.changelog`, `nav.community`, `nav.github` | Sticky header & mobile drawer |
| `hero.*` | `hero.title`, `hero.subtitle`, `hero.ctaPrimary`, `hero.ctaSecondary`, `hero.installTabUi`, `hero.installTabCli`, `hero.installTabRescue` | Homepage hero & install tabs |
| `stats.*` | `stats.stars`, `stats.forks`, `stats.latestVersion`, `stats.latestRelease`, `stats.license`, `stats.updatedAt`, `stats.unavailable` | GitHub stats strip (no npm downloads) |
| `features.*` | `features.heading`, `features.statusImplemented`, `features.statusPartial`, `features.statusPlanned`, `features.viewDetails` | Feature cards & status badges |
| `docs.*` | `docs.sidebarTitle`, `docs.tocTitle`, `docs.prev`, `docs.next`, `docs.lastVerified`, `docs.sourceRef`, `docs.editNote` | Docs & Developer Portal chrome |
| `changelog.*` | `changelog.title`, `changelog.latest`, `changelog.prerelease`, `changelog.publishedOn`, `changelog.viewOnGitHub`, `changelog.unavailable`, `changelog.summary`, `changelog.highlights`, `changelog.readFull`, `changelog.backToChangelog`, `changelog.newerRelease`, `changelog.olderRelease`, `changelog.releaseNav` | Synced releases index & per-release detail pages |
| `community.*` | `community.title`, `community.repo`, `community.issues`, `community.uiBug`, `community.bugReport`, `community.featureRequest`, `community.discussions`, `community.security`, `community.contributing` | GitHub-only community cards |
| `search.*` | `search.trigger`, `search.placeholder`, `search.empty`, `search.devNotice`, `search.close`, `search.resultsCount` | Pagefind search modal |
| `theme.*` | `theme.label`, `theme.system`, `theme.light`, `theme.dark` | Theme switcher dropdown |
| `lang.*` | `lang.switchLabel`, `lang.zhCn`, `lang.en` | Locale switcher |
| `code.*` | `code.copy`, `code.copied`, `code.copyFailed` | CodeBlock copy button & `aria-live` |
| `a11y.*` | `a11y.skipToContent`, `a11y.openMenu`, `a11y.closeMenu`, `a11y.openSidebar`, `a11y.breadcrumb`, `a11y.enlargeImage`, `a11y.demoBadge` | Screen-reader labels & demo badges |
| `footer.*` | `footer.product`, `footer.docs`, `footer.developers`, `footer.community`, `footer.license`, `footer.noTracking` | Global footer |
| `notFound.*` | `notFound.title`, `notFound.desc`, `notFound.goZh`, `notFound.goEn` | Custom 404 page |
