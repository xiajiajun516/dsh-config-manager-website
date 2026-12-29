# Phase 1 — Verified Feature Matrix

> **Audit Date**: `2026-12-29` · **Baseline**: `xiajiajun516/dsh-config-manager@v0.20.0`
> **Status Taxonomy**: `Implemented` | `Partial` | `Planned` | `Experimental` | `Deprecated` | `Unknown`
> Every row cites verified upstream source/test/doc paths. Unverified behaviors are explicitly qualified.

## 1. Core Capabilities Matrix

| Capability | Status | Evidence (Source / Tests / Docs) | Entrypoints (GUI / CLI / Agent) | Key Verified Limitations / Notes |
| --- | --- | --- | --- | --- |
| **Manual Backup / Export (ZIP)** | `Implemented` | `src/core/exporter.ts`, `src/adapters/file-collection.ts`, `src/core/backup.test.ts` | Home/Library Export panel; `dcm backup`; `config_backup` | Read-only export; SHA-256 `checksums.json`; optional custom name/note. CLI backup collects file-level subset (`skills`, `agentPresets`, `agentInstructions`, `self`, `pluginFiles`, plus `pluginData` subset) without `HostContext`. |
| **Optional Encrypted Archives (scrypt + AES-256-GCM)** | `Implemented` | `src/security/encryption.ts`, `src/security/container-kind.ts`, `CHANGELOG.md` (`v0.20.0` `#265`) | Export panel (`Export secrets` auto-enables encryption) | DCA1 container; random salt & IV; password memory-only. Lost password cannot be recovered. |
| **Pre-Import Safety Snapshots** | `Implemented` | `src/core/backup.ts` (`createSnapshot`), `src/core/analyzer.ts` | Automatic on import; Library → Local snapshots; `dcm snapshots` | Taken before applying imports; supports restore and GFS/retention pruning. |
| **Scheduled Backups (GFS Retention)** | `Implemented` | `src/sync/backup-scheduler.ts`, `src/sync/backup-schedule-config.ts`, `src/sync/retention-policy.ts` | Settings / Library schedule (`6h / 12h / 24h / 7d` or weekly) | Always `includeSecrets: false`, unencrypted. Delayed 2 min after startup. |
| **Restore from Snapshot + Auto-Rollback** | `Implemented` | `src/core/restore.ts`, `src/core/restore-wal.ts`, `src/core/restore-resume.ts`, `src/core/rollback.ts` | Library → Local snapshots; `dcm restore [--dry-run]`; `config_restore` | Uses WAL journal + pre-restore safety copies + `planId`/`planFingerprint` check. Resumes only provably safe operations; otherwise requires manual reconcile (`423`). Plugin uninstall is non-self-verifiable. |
| **Safe Import (Dry-Run + Consult + Conflict Picker)** | `Implemented` | `src/core/analyzer.ts`, `src/core/import-planning.ts`, `src/routes/import.ts` | Import wizard; `config_import_plan` / `config_import_apply` | Upload cap `256 MiB`; JSON body limit `4 MiB`. Zero-write dry-run, migration consult, per-item conflict choice (`Keep current` / `Use backup`). Encrypted archives require GUI unlock. |
| **Path Auto-Mapping & Cross-OS Migration** | `Implemented` | `src/client/import/PathMappingForm.tsx`, `src/adapters/workspaces.ts`, `CHANGELOG.md` (`#260`) | Import wizard path mapping step | Windows ↔ macOS/Linux rebasing + batch prefix replacement. Orphaned workspaces warn instead of aborting. |
| **Import from 30 Foreign AI Agents** | `Implemented` | `src/foreign/registry.ts` (30 frozen IDs), `src/foreign/truth-table.ts`, `src/cli/import-source.ts` | Home → Import from another agent; ⌘K; `dcm import --from <source>` | **30 sources**: `claude-code`, `hermes`, `cursor`, `codex`, `copilot`, `antigravity`, `gemini`, `reasonix`, `opencode`, `mimocode`, `zcode`, `grokbuild`, `openclaw`, `pi`, `kimi`, `kilocode`, `qoder`, `chatgpt`, `workbuddy`, `qwen`, `continue`, `cline`, `goose`, `dsh4`, `zed`, `crush`, `teleagent`, `trae`, `vibe`, `dsh`. Translates to bundle v1 ZIP; never reads secret values. 29 migrate chat history (Copilot config-only per README). Reasoning blocks & compression checkpoints not yet in IR (`F-01`/`F-02`). |
| **Sync — Git Private Repo** | `Implemented` | `src/sync/git/git-transport.ts`, `CHANGELOG.md` (`v0.20.0` `#261`) | Sync → Git card; `config_sync_*` | Supports **GitHub, GitCode, Gitee, GitLab, Bitbucket, CNB** presets (v0.20.0), private repo picker/creator for GitHub/GitCode/Gitee/GitLab, non-interactive token auth, Sync 2.0 `objects/` namespace, optional partial clone (`git ≥ 2.19`). |
| **Sync — WebDAV** | `Implemented` | `src/sync/webdav/webdav-transport.ts` | Sync → WebDAV card; `config_sync_*` | Sync 2.0 `objects/` namespace, ETag `If-Match`/`If-None-Match` (falls back to unconditional write if server omits ETag). |
| **Sync — S3-Compatible Object Storage** | `Implemented` | `src/sync/s3/s3-transport.ts`, `src/sync/s3/s3-providers.ts` | Sync → Object Storage (S3) card; `config_sync_*` | Supports AWS S3, Aliyun OSS (`x-oss-forbid-overwrite`), COS, MinIO, Kodo dialects. Note from `known-gaps.md` G-31: not end-to-end verified against live cloud credentials in repo test suite. |
| **Sync — GitHub Gist** | `Implemented` | `src/sync/gist/gist-transport.ts`, `docs/known-issues/known-limits.md` §6 | Sync → Gist card; `config_sync_*` | Legacy v1 channel designed for lightweight config sections. No blob externalization; no conditional request headers (GitHub rejects them with 400). Optional encrypted `~/.dsh/.credentials.yaml`. |
| **Auto-Sync Scheduler** | `Implemented` | `src/sync/autosync-scheduler.ts`, `src/sync/autosync-config.ts` | Per-channel toggle & schedule inside Sync | Per-channel config (`schemaVersion: 2`), 2-min startup delay, file watcher + 5-min remote poll. Never carries credentials or `manual` sections (`sessions`, `workspaces`, `pluginData`, `pluginAssets`, `customData`). |
| **Sync 2.0 Conflict Workbench** | `Implemented` | `src/sync/merge.ts`, `docs/known-issues/known-limits.md` §31 | Sync → Unresolved conflicts card | 3-way merge (`ancestorId` + hashes); refuses to guess without ancestor. Search, filter, evidence, per-item & bulk resolve (Local wins / Remote wins / Delete both). |
| **Sync 2.0 Undo Ledger** | `Implemented` | `docs/known-issues/known-limits.md` §29, `src/routes/sync-v2.ts` | Sync → Undoable sync operations | Full `list`/`detail`/`diff`/`preview`/`apply` with `planId` & 409 `plan-changed`. Skips `moved-on` files modified after sync. |
| **Sync 2.0 Diff / Version Restore UI** | `Partial` | `docs/known-issues/known-limits.md` §25, §27, §31, §26 | Backend endpoints live (`/sync/v2/diff`, `/restore`, `/snapshot-objects`); Sync UI standalone views partial | Single-object cap `64 MiB` (no streaming yet). Encrypted snapshot single-object restore not supported without unlocked key. Diff UI & standalone restore screens are marked partially wired in `known-limits.md` §31. |
| **Per-Turn Conversation Rewind (`↺`)** | `Implemented` | `src/core/rollback-point.ts`, `src/core/rollback-ledger.ts`, `docs/architecture/recovery.md` | Chat message `↺` button, `/rollback <id>`, Environment → Health | Captures at `turn/start`. Forks session + archives original (does NOT truncate in place). Supports `.dsh-rollback-ignore`. Default cap 20,000 files / 512 MiB per point. No CLI subcommand for rollback points. |
| **SAFE MODE & Recovery Orchestrator** | `Implemented` | `src/core/recovery-orchestrator.ts`, `src/routes/recovery.ts` | Environment → Health; `dcm web`; `dcm recover-stale-lock` | Blocks destructive writes while unresolved incidents exist; clearable only when `resolveSafeMode()` approves. |
| **Custom Data & `dsh.dataDirs` v3** | `Implemented` | `src/adapters/plugin-data.ts`, `CHANGELOG.md` (`v0.18.1`, `v0.19.0`) | `$DSH_HOME/dsh-config-manager/custom-data.json`; `dcm doctor` | Protocol extracted to `xiajiajun516/dsh-data-dirs`. Supports host-setting path lookup & online SQLite WAL consistent snapshots. Skips symlinks/junctions safely on both host & offline CLI. |
| **Profiles Management** | `Implemented` | `src/profiles/` (8 modules), `src/routes/profiles.ts` | Environment → Profiles | List, create from templates, copy, rename, delete, launch/stop independent web instances with heartbeat dedup. `desktop` profile is Electron-reserved (read-only managed error on mutate/launch). |
| **Configuration Marketplace** | `Implemented` | `src/market/` (16 modules), `src/routes/market.ts` | Library footer → Browse / Publish to market; ⌘K | Browse official/community configs, supply-chain warnings, anonymous GitHub star counts, GitHub device-flow publish with auto-PR. |
| **Space (Disk Usage & Deletion)** | `Implemented` | `src/routes/backup.ts` (`/disk-usage/*`), `docs/contracts/disk-delete-api-v1.md` | Environment → Space | 14-zone allowlist, preview/apply + `planId`, one-click rebuildable cache selection, explicit deletion. |
| **Offline Rescue CLI (`dcm` / `dsh-config-manager`)** | `Implemented` | `src/cli/help.ts`, `src/cli/index.ts`, `src/cli/web/server.ts` | **11 commands**: `web`, `snapshots`, `verify`, `doctor`, `backup`, `import`, `restore`, `sessions`, `recover-stale-lock`, `reinstall`, `help` | Zero `@deepseek-ai/*` runtime deps. `dcm web` binds strictly to `127.0.0.1` with one-time token → `HttpOnly; SameSite=Strict` cookie and `CSP default-src none`. |
| **Agent Model Tools (9)** | `Implemented` | `src/core/model-tools.ts`, `docs/architecture/agent-tools.md` | DSH session tool calls (when `tools` service available) | **9 tools** (README says 5 — drift flagged in `documentation-audit.md`): `config_backup`, `config_list_snapshots`, `config_restore`, `config_sync_push`, `config_sync_pull`, `config_sync_preview`, `config_sync_apply`, `config_import_plan`, `config_import_apply`. Hard blocks `includeSecrets: true` and `sessions` sync. |
| **Proxy Support** | `Implemented` | `README.md`, `src/utils/proxy.ts` | `HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY` (`DSH_CONFIG_MANAGER_PROXY=off` disables) | Outbound `fetch()` and WebDAV honor proxy env vars. |
| **LAN / Tunnel Access Fence** | `Implemented` | `src/routes/kit.ts`, `src/routes/request-trust.ts`, `docs/known-issues/known-limits.md` §7 | `/api/dsh-config-manager/*` | Loopback allowed directly; non-loopback delegates to DSH `connection.admit` (0.3+) / `requestRejection` (older) or fails closed to loopback-only. **Important caveat**: local non-browser processes on the same machine can reach exact routes without DSH cookie auth. |
| **Schema v1 → v2 Auto-Migration** | `Planned` | `src/migrations/`, `docs/known-issues/known-gaps.md` `G-07` | Placeholder wired | `MIN_SUPPORTED_SCHEMA_VERSION = CURRENT_SCHEMA_VERSION = 1`; migration branch currently unreachable until schema v2 exists. |
| **Streaming Sync 2.0 (>64 MiB Objects)** | `Planned` | `docs/known-issues/known-limits.md` §26 | — | Future v2.1 item; currently capped at `64 MiB` fail-closed. |
| **Live Cloud S3/OSS/COS/Kodo E2E CI** | `Unknown` | `docs/known-issues/known-gaps.md` `G-31` | — | No real cloud credentials tested in repository CI; mock/contract tests exist. |

## 2. Verified Configuration Sections (`src/schema/section-registry.ts` — 20 Total)

| Order | Section ID | Display Name | Portability | Sync Opt-In | Default Included | Risk Tier | Config Snapshot |
| ---: | --- | --- | --- | --- | --- | --- | --- |
| 1 | `settings` | Settings | `portable` | `off` | `true` | `low` | `true` |
| 2 | `ui` | UI Preferences | `portable` | `off` | `true` | `low` | `true` |
| 3 | `providers` | Providers & Models | `portable` | `off` | `true` | `low` | `true` |
| 4 | `plugins` | Plugin list | `portable` | `off` | `true` | `medium` | `true` |
| 5 | `mcp` | MCP Servers | `platformSpecific` | `auto` | `true` | `medium` | `true` |
| 6 | `prompts` | Prompts | `portable` | `off` | `true` | `low` | `true` |
| 7 | `skills` | Skills | `portable` | `off` | `true` | `low` | `true` |
| 8 | `agentPresets` | Agent Presets | `portable` | `off` | `true` | `low` | `true` |
| 9 | `agentInstructions` | Agent Instructions | `portable` | `off` | `true` | `low` | `true` |
| 10 | `workspaces` | Workspaces | `platformSpecific` | `manual` | `true` | `medium` | `true` |
| 11 | `pluginFiles` | Plugin config files | `deviceSpecific` | `off` | `false` | `high` | `true` |
| 12 | `credentialsStatus` | Credentials Status | `deviceSpecific` | `off` | `true` | `high` | `true` |
| 13 | `secrets` | Secrets | `deviceSpecific` | `off` | `false` | `high` | `false` |
| 14 | `sessions` | Sessions | `deviceSpecific` | `manual` | `false` | `high` | `false` |
| 15 | `self` | Config Manager settings | `portable` | `off` | `true` | `low` | `true` |
| 16 | `pluginData` | Plugin data dirs | `deviceSpecific` | `manual` | `false` | `high` | `false` |
| 17 | `pluginAssets` | Plugin large files | `deviceSpecific` | `manual` | `false` | `high` | `false` |
| 18 | `attachments` | Attachments | `deviceSpecific` | `off` | `false` | `high` | `false` |
| 19 | `sharedAgents` | Shared Agents (`~/.agents`) | `platformSpecific` | `auto` | `false` | `low` | `true` |
| 20 | `customData` | Custom data | `deviceSpecific` | `manual` | `false` | `high` | `false` |

## 3. Website Feature Page Impact

Per [`docs/CONTENT-STRUCTURE.md`](../docs/CONTENT-STRUCTURE.md), only **`Implemented`** capabilities are presented as shipped features. The 6 planned feature pages (`backup-restore`, `export-import`, `migration`, `sync`, `rewind-rescue`, `ecosystem`) are all backed by verified `Implemented` capabilities — with explicit transparency around the `Partial` Sync 2.0 `diff`/standalone `restore` UI screens and the `64 MiB` object cap.
