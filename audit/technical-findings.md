# Phase 1 — Technical Findings, User Journeys & Asset Readiness

> **Audit Date**: `2026-12-29` · **Baseline**: `xiajiajun516/dsh-config-manager@v0.20.0`

## 1. Verified End-to-End User Journeys

| Journey | Verified Steps | Source Evidence |
| --- | --- | --- |
| **Install (DSH UI — Recommended)** | DSH left sidebar → **Plugins** → **Add plugin** → enter `dsh-config-manager` → restart DSH → **Settings → Backup & Migration** | `README.md`, `README.zh-CN.md` |
| **Install (DSH CLI)** | `dsh plugin --profile web add dsh-config-manager@latest` → restart DSH | `README.md` |
| **Install (Standalone Rescue CLI)** | `npm install -g dsh-config-manager@latest --omit=peer` (zero `@deepseek-ai/*` runtime deps) | `README.md`, `package.json` |
| **Initial Navigation / Onboarding** | 4 top-level plugin pages: **Home**, **Artifact library**, **Sync**, **Environment** (`Health` / `Profiles` / `Space`). Export, Import, and Marketplace open as flow panels. `⌘K` opens command palette. | `README.md`, `assets/README.md` |
| **Backup / Export** | Home/Library → Export → choose recommended or custom units (across 20 sections) → optional filename/note & scrypt/AES-256-GCM encryption → SHA-256 ZIP saved to `<dataDir>/exports` | `src/core/exporter.ts`, `src/schema/section-registry.ts` |
| **Import & Cross-OS Migration** | Import panel → upload ZIP (≤ 256 MiB) → unlock if DCA1 encrypted → zero-write Dry-Run + Migration Consult → resolve conflicts (`Keep current` / `Use backup`) → batch path prefix mapping → auto pre-import snapshot → apply → auto-rollback on failure → restart DSH if plugins/MCP changed | `src/core/analyzer.ts`, `docs/architecture/backup-restore.md` |
| **Import from 30 AI Agents** | Home → **Import from another agent** (or `dcm import --from <source> [--dry-run] [--out <path>]`) → converts to standard bundle v1 ZIP → enters normal preview/conflict/snapshot import flow | `src/foreign/registry.ts`, `src/cli/import-source.ts` |
| **Snapshot Restore** | Library → **Local snapshots** → preview → confirm restore; OR offline `dcm restore [--id <id>] [--dry-run]` (when DSH is stopped) | `src/core/restore.ts`, `src/cli/help.ts` |
| **Per-Turn Conversation Rewind (`↺`)** | Click `↺` on user message (or run `/rollback <id>`) → inspect per-file diff preview → branch conversation & archive original (optional file revert) | `src/core/rollback-point.ts`, `docs/architecture/recovery.md` |
| **Remote Sync (4 Channels)** | Configure Git (GitHub/GitCode/Gitee/GitLab/Bitbucket/CNB), WebDAV, S3-compatible, or Gist → push/pull/auto-sync → resolve conflicts in 3-way workbench → undo recent sync ops via ledger | `src/sync/`, `CHANGELOG.md` (`v0.20.0`) |
| **Offline Rescue (DSH Broken)** | Run `dcm web` (loopback `127.0.0.1` console with one-time token) or CLI commands: `snapshots`, `restore`, `verify`, `backup`, `sessions list\|doctor\|repair [--fix]`, `recover-stale-lock`, `reinstall [--dry-run] [--yes]`, `doctor` | `src/cli/help.ts`, `src/cli/web/server.ts` |

## 2. Common Errors & Verified Troubleshooting Topics

1. **Changes don't take effect after importing plugins/MCP**: Restart DSH required — host does not hot-load plugin directory changes (`known-limits.md` §2).
2. **Encrypted ZIP rejected as unreadable / prompts for password**: DCA1 container must be unlocked before analysis; password is memory-only and unrecoverable if lost (`known-limits.md` §9).
3. **DSH desktop profile operations fail**: `desktop` is Electron-reserved; mutations/launch return `managedProfile` (`known-limits.md` §10).
4. **Remote sync skipped or blocked**: Unresolved conflicts (`all-conflicted`), incomplete prior landing (`all-unlanded`), or remote moved ahead (`blocked`). Resolve in conflict workbench or re-merge before pushing (`agent-tools.md`, `sync.md`).
5. **Quiet logs after `dsh web`**: Default log level is `warn`; set `DSH_CONFIG_MANAGER_LOG_LEVEL=info` before starting DSH (`README.md`).
6. **Non-GitHub Git hosts popping system credential manager (fixed in v0.20.0)**: Upgrade to `v0.20.0` where all git subprocesses disable interactive GCM prompts and use host-specific Basic Auth presets (`CHANGELOG.md` `#261`).
7. **Stale lock after force-killed DSH**: Use `dcm recover-stale-lock` (`src/cli/help.ts`).
8. **Session history invisible across DSH versions**: Unidirectional format compatibility (newer reads older; older silently skips newer — `compat-matrix.md` §3.5). Upgrade target DSH before migrating.

## 3. Security & Compatibility Boundaries (Must Be Represented Accurately)

- **DSH support**: `>=0.1.0-rc.6 <0.5.0-0` (verified through `0.4.0-alpha.1` load/routes/client bundle in `compat-matrix.md` §3.6; `0.4` stable not yet published).
- **Node requirement**: Plugin declares `^22.19.0 || >=24.0.0`; note DSH `0.4.0-alpha.1` requires `^24.22.3 || >=26.13.1`.
- **Auth boundary (`kit.endpoint()`)**: Loopback requests (`127.0.0.1`/`::1`) are allowed directly; non-loopback requests delegate to DSH `connection.admit` (0.3+) / `requestRejection` (older) or fail closed to loopback-only. Local non-browser processes on the same host can call exact plugin routes without DSH cookie auth — recommend SSH port forwarding (`ssh -L 3080:127.0.0.1:3080 you@server`) over exposing ports directly.
- **Secret handling**: Default backups exclude secrets; credential slots cannot be read back from DSH (`known-limits.md` §1); sync encryption password is the single persisted slot exception (`SECURITY.md`).

## 4. Visual Asset Readiness for Phase 3–4

All verified assets below exist in `d:\Projects\personal\dsh-config-manager\assets\` (plus `icon.svg`) and can be copied into `dsh-config-manager-website/public/images/` during Phase 4 (with provenance recorded):

| Asset Group | Files Available | Size Range | Reuse Plan |
| --- | --- | --- | --- |
| Brand Mark | `icon.svg` | ~900 B | Header logo, favicon, OG card, Hero accent |
| Real UI Screenshots (EN & ZH) | `screenshot-overview-{en,zh}.png`, `screenshot-backups-{en,zh}.png`, `screenshot-sync-{en,zh}.png`, `screenshot-profiles-{en,zh}.png` | 19–35 KB each | Homepage real product showcase + Feature pages (lightbox-enabled on mobile) |
| Migration / Workflow Diagrams (EN/ZH × Light/Dark) | `migration-flow-*`, `how-it-works-*`, `quick-start-*`, `import-preview-*` (16 SVGs) | 2–14 KB each | Theme-aware `<picture>` diagrams in Hero/Overview, Quick Start, and Export/Import docs |
| Community Charts (Light/Dark) | `star-history-{dark,light}.svg`, `contributors-{dark,light}.svg` | 11–70 KB each | Community page (clearly attributed to GitHub history) |

*(Note: verify screenshots visually during Phase 3–4 to confirm zero private paths or credentials appear before copying.)*

## 5. Pending Confirmation / Open Items for Phase 2–6

1. **Remote website repo creation (`xiajiajun516/dsh-config-manager-website`)**: Ready to create via `gh` when entering Phase 6 deployment (or earlier if desired); currently kept local-only per Phase 0–1 plan.
2. **npm download counts display**: Currently **omitted** by default under zero-fabrication policy; confirm whether to integrate live `api.npmjs.org` fetch in `scripts/sync-github-data.mjs` or show GitHub Stars/Forks/Release only.
3. **Updating main repo `homepageUrl`**: Main repo `homepageUrl` is currently empty (`""`). Setting it to the GitHub Pages URL requires user confirmation since it touches main repo metadata.
4. **Community Discord link**: Verified **not present** in main repo. Community page will feature verified GitHub channels only unless the maintainer provides a Discord invite URL.
5. **ADR-005 finalization**: Move `ADR-005` (GitHub snapshot sync cadence & workflow write mode) from `Proposed` → `Accepted` in Phase 2.
