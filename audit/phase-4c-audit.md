# Phase 4C Audit Report — Full Bilingual Content, Community Hub & Sitemap Reconciliation

> **Status**: Complete on `main` (`6dc0e99`) — **Paused for review prior to Phase 4D**
> **Date**: `2026-12-29`
> **Stack**: `astro@5.18.2` · `@astrojs/sitemap@3.7.8` · `@astrojs/check@0.9.12` · `pagefind@1.6.0` · `typescript@5.9.3`
> **Independent Spike**: `spike/astro-7-upgrade` (`6e2bbc0`) — see [astro-upgrade-evaluation.md](./astro-upgrade-evaluation.md)
> **Main Repository Boundary**: `d:\Projects\personal\dsh-config-manager` was kept strictly read-only by this task. At final guard check (`2026-12-29 20:10`), `check-main-repo-boundary` flagged 5 dirty files from concurrent external edits (`scripts/run-tests.mjs` and 4 sync tests, matching recent commits `2d5aa003`–`3ee46b1b` removing `sync-v1`). Zero edits were made by the website task.

---

## 1. Complete 32-Pair Sitemap Reconciliation

Earlier Phase 4B reporting listed `3 seed + 5 features + 12 docs + 8 developers = 28 pairs`. That **28-pair** figure counted **only the 3 markdown Content Collections** (`features/`, `docs/`, `developers/`) and omitted the **4 hub/special routes** defined in [SITE-SITEMAP.md](../architecture/SITE-SITEMAP.md) (`home`, `features/index`, `community`, `changelog`). **Zero pages were dropped or cancelled.**

| # | Group | Route Key / Slug | ZH-CN URL | EN URL | Phase | Status |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | Hub | `home` | `/zh-cn/` | `/en/` | 4A | Live |
| 2 | Hub | `features` | `/zh-cn/features/` | `/en/features/` | 4B | Live |
| 3 | Hub | `community` | `/zh-cn/community/` | `/en/community/` | 4C | Live (GitHub-only, real SVGs) |
| 4 | Hub | `changelog` | `/zh-cn/changelog/` | `/en/changelog/` | **4D** | **Deferred to 4D** *(pairs with live `sync-github-data.mjs`)* |
| 5 | `features/` | `backup-restore` | `/zh-cn/features/backup-restore/` | `/en/features/backup-restore/` | 4A (seed) | Live |
| 6 | `features/` | `export-import` | `/zh-cn/features/export-import/` | `/en/features/export-import/` | 4C | Live |
| 7 | `features/` | `migration` | `/zh-cn/features/migration/` | `/en/features/migration/` | 4C | Live |
| 8 | `features/` | `sync` | `/zh-cn/features/sync/` | `/en/features/sync/` | 4C | Live *(notes `Partial` v2 UI)* |
| 9 | `features/` | `rewind-rescue` | `/zh-cn/features/rewind-rescue/` | `/en/features/rewind-rescue/` | 4C | Live |
| 10 | `features/` | `ecosystem` | `/zh-cn/features/ecosystem/` | `/en/features/ecosystem/` | 4C | Live |
| 11 | `docs/` | `introduction` | `/zh-cn/docs/introduction/` | `/en/docs/introduction/` | 4C | Live |
| 12 | `docs/` | `installation` | `/zh-cn/docs/installation/` | `/en/docs/installation/` | 4C | Live |
| 13 | `docs/` | `quick-start` | `/zh-cn/docs/quick-start/` | `/en/docs/quick-start/` | 4A (seed) | Live |
| 14 | `docs/` | `basic-usage` | `/zh-cn/docs/basic-usage/` | `/en/docs/basic-usage/` | 4C | Live |
| 15 | `docs/` | `backup-guide` | `/zh-cn/docs/backup-guide/` | `/en/docs/backup-guide/` | 4C | Live |
| 16 | `docs/` | `restore-guide` | `/zh-cn/docs/restore-guide/` | `/en/docs/restore-guide/` | 4C | Live |
| 17 | `docs/` | `import-export-guide` | `/zh-cn/docs/import-export-guide/` | `/en/docs/import-export-guide/` | 4C | Live |
| 18 | `docs/` | `migration-guide` | `/zh-cn/docs/migration-guide/` | `/en/docs/migration-guide/` | 4C | Live |
| 19 | `docs/` | `sync-guide` | `/zh-cn/docs/sync-guide/` | `/en/docs/sync-guide/` | 4C | Live |
| 20 | `docs/` | `offline-cli-guide` | `/zh-cn/docs/offline-cli-guide/` | `/en/docs/offline-cli-guide/` | 4C | Live *(all 11 CLI commands)* |
| 21 | `docs/` | `security-guide` | `/zh-cn/docs/security-guide/` | `/en/docs/security-guide/` | 4C | Live |
| 22 | `docs/` | `troubleshooting` | `/zh-cn/docs/troubleshooting/` | `/en/docs/troubleshooting/` | 4C | Live |
| 23 | `docs/` | `faq` | `/zh-cn/docs/faq/` | `/en/docs/faq/` | 4C | Live |
| 24 | `developers/` | `architecture-overview` | `/zh-cn/developers/architecture-overview/` | `/en/developers/architecture-overview/` | 4A (seed) | Live |
| 25 | `developers/` | `project-structure` | `/zh-cn/developers/project-structure/` | `/en/developers/project-structure/` | 4C | Live |
| 26 | `developers/` | `development-setup` | `/zh-cn/developers/development-setup/` | `/en/developers/development-setup/` | 4C | Live |
| 27 | `developers/` | `contributing` | `/zh-cn/developers/contributing/` | `/en/developers/contributing/` | 4C | Live |
| 28 | `developers/` | `contracts-and-formats` | `/zh-cn/developers/contracts-and-formats/` | `/en/developers/contracts-and-formats/` | 4C | Live *(20 sections)* |
| 29 | `developers/` | `agent-tools` | `/zh-cn/developers/agent-tools/` | `/en/developers/agent-tools/` | 4C | Live *(all 9 tools)* |
| 30 | `developers/` | `extensions-and-plugins` | `/zh-cn/developers/extensions-and-plugins/` | `/en/developers/extensions-and-plugins/` | 4C | Live |
| 31 | `developers/` | `testing-guide` | `/zh-cn/developers/testing-guide/` | `/en/developers/testing-guide/` | 4C | Live *(901 test files)* |
| 32 | `developers/` | `release-process` | `/zh-cn/developers/release-process/` | `/en/developers/release-process/` | 4C | Live |

**Totals**:
- **31 / 32 pairs live** (62 localized HTML pages) + `/` root redirect + `/404.html` = **64 built HTML pages**.
- After Phase 4D adds `/<lang>/changelog/`: **32 / 32 pairs (64 localized pages) + 2 system = 66 HTML pages**, matching [SITE-SITEMAP.md](../architecture/SITE-SITEMAP.md) 1:1.

---

## 2. Phase 4C Deliverables

1. **56 Markdown Content Files (`28` symmetric pairs, `zh-cn` + `en`)**:
   - `src/content/features/`: 6 pairs (12 files).
   - `src/content/docs/`: 13 pairs (26 files).
   - `src/content/developers/`: 9 pairs (18 files).
   - Every pair shares identical kebab-case slugs, matching `sourceHash` (`v0.20.0`), verified upstream `sourceRef` paths, H2→H3 hierarchy, and labeled fenced code blocks.
2. **Community Hub (`src/pages/[lang]/community.astro`)**:
   - Verified GitHub-only channels (Repository, bilingual Issue forms, Discussions, Contributors, Security Advisories, Contributing guide).
   - **Zero Discord links** and **zero npm download badges**.
   - Dual-theme real upstream SVG charts copied read-only with commit dates documented:
     - `star-history-{light,dark}.svg` (upstream commit `8acbb401`, `2026-12-29T10:50:49Z`)
     - `contributors-{light,dark}.svg` (upstream commit `52bbb5b0`, `2026-12-29T00:15:03Z`)
3. **Navigation & Layout Cleanup**:
   - Wired header, footer, homepage, and features index links to live routes (only `Changelog` temporarily points to `/#compatibility` until Phase 4D).
   - Removed the temporary `docs.verticalSliceNote` banner from `src/layouts/DocsLayout.astro`.
4. **Dynamic Smoke Validator**:
   - Upgraded [check-dist-smoke.mjs](../scripts/check-dist-smoke.mjs) to dynamically scan **every** HTML file in `dist/`, validate SEO metadata (`<title>`, description, canonical, `hreflang` trio, JSON-LD), forbidden strings, Pagefind bilingual index, local `href`/`src` resolution under `/dsh-config-manager-website/`, and 17 HTTP 200 subpath routes.
5. **Independent Astro 7.5.4 Security Upgrade Spike**:
   - Completed on isolated branch `spike/astro-7-upgrade` (`6e2bbc0`); see [astro-upgrade-evaluation.md](./astro-upgrade-evaluation.md).

---

## 3. Factual Truthfulness & Upstream Corrections Reflected

All content aligns strictly with `xiajiajun516/dsh-config-manager@v0.20.0` (verified `2026-12-29`) and [BILINGUAL-CONTENT-MAP.md](../docs/BILINGUAL-CONTENT-MAP.md):
- **Agent tools**: All **9** model tools verified in `src/core/model-tools.ts` (corrects stale upstream README).
- **CLI commands**: All **11** commands verified in `src/cli/help.ts` (includes `doctor` and `help`).
- **Config sections**: All **20** sections verified in `src/schema/section-registry.ts` (corrects stale upstream `core.md`).
- **External AI agents**: **30** foreign agent IDs verified in `src/foreign/registry.ts` (29 with chat history; Copilot config-only).
- **Sync 2.0 boundaries**: Explicitly documents `Partial` status for standalone v2 diff/restore UI screens and `64 MiB` single-object limit (streaming is `Planned`).
- **Test suite**: **901** test files (`733` in `src/` + `168` in `tests/`).

---

## 4. Verification Results (`main` at `6dc0e99`)

| Check | Result | Details |
| --- | --- | --- |
| `npm run check:governance` | PASS | Updated to include `audit/phase-4c-audit.md` and `audit/astro-upgrade-evaluation.md` (re-run below) |
| `npm run check:guards` | 7/8 PASS, 1 external FAIL | 7/8 website-scoped guards passed; `check-main-repo-boundary` reported 5 externally modified files in `d:\Projects\personal\dsh-config-manager` (`2026-12-29 20:10`) — see note below |
| `npm run check:stress` | PASS | 34/34 stress-test cases passed (verified on spike too) |
| `npm test` | PASS | 18/18 unit tests across 5 suites (`360.5 ms`) |
| `npm run typecheck` | PASS | 44 files · `0 errors / 0 warnings / 0 hints` |
| `npm run build` | PASS | `64` pages built (`2.11s` clean rerun); Pagefind `v1.6.0` indexed `2` languages (`zh-cn`, `en`), `62` pages, `6,914` words (`0.100s`) |
| `node scripts/check-dist-smoke.mjs` | PASS | `64` HTML pages scanned · `3,277` local `href`/`src` refs verified · `17/17` HTTP 200 routes · `0` errors |
| Main repo boundary | EXTERNAL DIRTY (read-only respected) | `d:\Projects\personal\dsh-config-manager` has 5 dirty files from concurrent external sync-v1 removal work (`20:10:18`–`20:10:27`), untouched by this session. Website content remains pinned to released baseline `v0.20.0`. |

*(Note: `npm run check:ci` passes with notice `no workflows directory yet` — GitHub Actions workflows are scheduled for Phase 4D.)*

---

## 5. Open Items & Known Limitations

1. **`Changelog` route (`/<lang>/changelog/`)**: Not built yet — temporarily linked to `/#compatibility`. Scheduled for **Phase 4D** alongside live `scripts/sync-github-data.mjs`.
2. **GitHub Actions CI/Sync/Deploy workflows**: `.github/workflows/` not yet created — scheduled for **Phase 4D**.
3. **Security advisories on `main` (`astro@5.18.2`)**: 9 total (`1 critical`, `5 high`, `2 moderate`, `1 low`). Full evaluation and upgrade path documented in [astro-upgrade-evaluation.md](./astro-upgrade-evaluation.md).
4. **Community SVG charts**: Snapshot committed from `2026-12-29` upstream commits; refresh cadence will be addressed alongside Phase 4D automation notes.
5. **Upstream `sync-v1` removal (post-`v0.20.0`)**: Main repo HEAD has moved ahead of `v0.20.0` (`2d5aa003`–`3ee46b1b`, removing `sync-v1`, with 5 concurrent dirty files at `2026-12-29 20:10`). Per `SOURCE-OF-TRUTH.md`, website docs stay pinned to the official released baseline `v0.20.0` until the next GitHub Release ships.

---

## 6. Proposed Phase 4D Plan (Pending User Approval)

1. **Decision Gate — Astro 7 Merge**: Confirm approval to amend ADR-001, merge `spike/astro-7-upgrade` into `main`, and switch `src/content.config.ts` to `import { z } from 'astro/zod'`.
2. **Changelog Route**: Build `src/pages/[lang]/changelog.astro` using `ReleaseCard` + sanitized `src/data/releases.json`, and update all header/footer `Changelog` links to `/<lang>/changelog/` (bringing total to **32/32 pairs = 66 HTML pages**).
3. **Live GitHub Sync Script**: Implement `scripts/sync-github-data.mjs` per ADR-005 (schema validation, non-empty guard, never overwrite valid snapshot on API error, stale flag, sanitized release markdown, zero npm download calls).
4. **GitHub Actions Workflows**: Create least-privilege `.github/workflows/` (`ci.yml`, `sync-github-data.yml`, `deploy-pages.yml`) verified by `check-ci-gates.mjs` (`continue-on-error` forbidden, strict `needs:` gating).
5. **SEO Polish**: Generate static `1200×630` Open Graph image (no hardcoded stats) and audit all metadata across the 66 built pages.
