# Phase 1 — Upstream Documentation & Drift Audit

> **Audit Date**: `2026-12-29` · **Main Repo**: `xiajiajun516/dsh-config-manager@v0.20.0` (read-only)

## 1. Upstream Documentation Inventory

### Root-Level Documents
- `README.md` (EN, 252 lines) — Product overview, highlights, screenshots, install, quick start, features, CLI table, security, FAQ, limitations, feedback, star history, contributors.
- `README.zh-CN.md` (ZH, 252 lines) — Chinese mirror of `README.md`.
- `CHANGELOG.md` (Bilingual ZH+EN, 4,389 lines) — Keep a Changelog format, gated by CI during publishing.
- `SECURITY.md` (Bilingual ZH+EN, 68 lines) — Supported versions, security invariants, private advisory disclosure.
- `DEVELOPERS.md` (ZH, 418 lines) — Dev commands, architecture overview, `kit.endpoint()` auth boundary, npm OIDC publishing, CI pipeline.
- `DESIGN.md` (ZH, 233 lines) — DSH-embedded plugin design system (`--dsw-*` → `--cm-*` tokens, 564×720 canvas).
- `AGENTS.md` (ZH) — Main repository agent rules & verification guide.

### `docs/` Partitions (**210 Markdown files total**)

| Partition | Files | Language Profile | Purpose |
| --- | ---: | --- | --- |
| `docs/plans/` | 136 | Chinese-primary | Active & historical implementation plans (process records) |
| `docs/architecture/` | 16 | Chinese-primary | Live architecture specs & domain hard rules |
| `docs/evidence/` | 14 | Chinese-primary | Real-device test evidence & incident logs |
| `docs/contracts/` | 13 | Chinese-primary (1 EN file: `plugin-data-declaration.en.md`) | Wire formats, JSON schemas, compat matrix |
| `docs/ui/` | 7 | Chinese-primary | Plugin UI component & page specs |
| `docs/contributing/` | 6 | Chinese-primary | Doc maintenance, versioning, PR workflow |
| `docs/agents/` | 5 | Chinese-primary | Issue tracking, triage labels, glossary |
| `docs/audits/` | 5 | Chinese-primary | Generated & point-in-time audits |
| `docs/known-issues/` | 4 | Chinese-primary | `known-limits.md`, `known-gaps.md`, `tech-debt.md` |
| `docs/` root | 2 | Chinese-primary | `index.md`, `overview.md` |
| `docs/out-of-scope/` | 1 | Chinese-primary | Out-of-scope boundary record |
| `docs/_template/` | 1 | Chinese-primary | Doc template |

## 2. Verified Outdated / Drifted Facts Found

Per [`docs/SOURCE-OF-TRUTH.md`](../docs/SOURCE-OF-TRUTH.md), the website **MUST follow executable code & tests**, never stale upstream prose. The following upstream discrepancies were found (main repo left untouched):

| # | Location | Upstream Claim | Actual Verified Code Reality | Severity | Website Action |
| --- | --- | --- | --- | --- | --- |
| D1 | `README.md`, `README.zh-CN.md` (Highlights & Agent tools) | "5 model tools" (`config_backup`, `config_list_snapshots`, `config_restore`, `config_sync_push`, `config_sync_pull`) | **9 model tools** registered in `src/core/model-tools.ts` and documented in `docs/architecture/agent-tools.md` (adds `config_sync_preview`, `config_sync_apply`, `config_import_plan`, `config_import_apply`) | **High** | Website documents all **9 verified tools** accurately. |
| D2 | `README.md`, `README.zh-CN.md` (CLI table) | Lists 9 CLI commands (omits `doctor` and `help`) | `src/cli/help.ts` defines **11 commands**, including `doctor [<package.json>] [--json]` (validates plugin `dsh.dataDirs` declarations) and `help` | **Medium** | Website CLI reference covers all **11 commands** from `src/cli/help.ts`. |
| D3 | `docs/architecture/core.md` §4 & `src/schema/section-registry.ts` comment | "17 项" / "17 个分区" | `SECTION_REGISTRY` actually contains **20 sections** (`applyOrder` 1–20: adds `pluginAssets`, `attachments`, `sharedAgents`, `customData`) | **Medium** | Website documents the exact **20 sections**. |
| D4 | `docs/overview.md` & `DEVELOPERS.md` | Stale module counts (`adapters: 24`, `foreign: 74`, `16 adapters`, "7 endpoints") | Actual `v0.20.0` counts verified `2026-12-29`: `adapters: 39`, `foreign: 75`, `client: 253`, `routes: 28`, `sync: 188`, `core: 131` (**919** non-test `.ts`/`.tsx` source files incl. `.d.ts`, **901** TS test files under `src/`+`tests/` + **5** `integrations/*.test.mjs` = **906** test files; test *cases* are individual `test()` assertions, not counted here) | **Low–Medium** | Website cites verified counts with explicit source-file / test-file / test-case distinction and audit date stamp (`2026-12-29`). |
| D5 | `README.md` vs `README.zh-CN.md` (footer) | `README.zh-CN.md` links to `docs/index.md` and `DEVELOPERS.md`; `README.md` omits this footer link | Asymmetric EN/ZH footer | **Low** | Website provides symmetric Developer Portal navigation in both languages. |
| D6 | `docs/contracts/compat-matrix.md` §6 (Rules M1/M6) | Prose inside M1/M6 still mentions historical `<0.3.0-0` / `14` peers alongside updated §3.1/§3.6 (`<0.5.0-0` / `16` DSH peers) | `package.json` declares `dsh: >=0.1.0-rc.6 <0.5.0-0` and **16** `@deepseek-ai/*` peers (+ React/ReactDOM = 18 total) | **Medium** | Website uses `package.json` (`>=0.1.0-rc.6 <0.5.0-0`, 18 total peers / 16 DSH peers). |
| D7 | `docs/known-issues/known-limits.md` §2 vs §31/§29 | Historical headings reflect incremental evolution (`diff`/`restore` partial UI vs closed `undo`) | Read-only backend endpoints live; `conflict` workbench & `undo` shipped; `diff` & standalone `restore` UI remain partial | **Low** | Website accurately separates shipped UI from backend-only/partial capabilities. |

## 3. Language Coverage & International Accessibility Gap

- **99.5% of deep technical docs are Chinese-only**: Inside `docs/` (210 files), only **1 file** (`docs/contracts/plugin-data-declaration.en.md`) has an English version. `DEVELOPERS.md` and `DESIGN.md` are Chinese-only.
- **High-value website opportunity**: The official website's bilingual **Developer Portal** and **User Documentation** will make DSH Config Manager dramatically more accessible to international developers and users for the first time.

## 4. Duplication & User Comprehension Findings

1. **Internal jargon density**: Upstream docs focus heavily on maintainer invariants (WAL sentinels, `planFingerprint`, `run-store` ratchets, `kit.endpoint()`). On the website, **User Docs** should translate workflows into plain actionable steps while **Developer Portal** links and accurately summarizes architecture & contracts.
2. **Stale prose risk**: Hardcoding volatile counts (like test count or module counts) in multiple places caused upstream drift (D1–D4). Website pages should keep volatile metrics centralized in `src/data/` or date-stamped tables.
3. **Sync channel nuance**: Users frequently confuse Sync 2.0 (Git/WebDAV/S3 `objects/`, no credentials) with legacy Gist v1 (optional encrypted credentials, no blob externalization). Website Sync Guide should present a crisp side-by-side comparison matrix.
