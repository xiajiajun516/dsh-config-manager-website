# Phase 4D Audit Report — Astro 7.5.4 Integration, Changelog, Sync Automation, CI & SEO

> **Status**: Complete on `main` — **Paused for review prior to Phase 5**
> **Date**: `2026-12-29`
> **Stack**: `astro@7.5.4` (Vite 8 / Rolldown, Shiki 4, `astro/zod`) · `@astrojs/sitemap@3.7.8` · `@astrojs/check@0.9.12` · `pagefind@1.6.0` · `typescript@5.9.3` · Node `^22.23.4 || >=24.0.0` (CI Node `24`)
> **Main Repository Boundary**: `d:\Projects\personal\dsh-config-manager` kept strictly read-only throughout. Zero remote repo creation, zero GitHub Pages changes, zero deployment (Phase 6 only).

---

## 1. Complete 32/32 Sitemap Verification

All **32 symmetric route pairs** from [SITE-SITEMAP.md](../architecture/SITE-SITEMAP.md) are now live (`64` localized HTML pages + `/` root language detector + `/404.html` = **66 built HTML pages**):

| Group | Pairs | Localized Pages | Routes | Status |
| --- | ---: | ---: | --- | --- |
| System / Root | — | — | `/`, `/404.html` | **2 / 2 Live** |
| Hub & Special | **4** | **8** | `/<lang>/`, `/<lang>/features/`, `/<lang>/changelog/`, `/<lang>/community/` | **4 / 4 Live** *(Changelog added in 4D)* |
| `features/` | **6** | **12** | `backup-restore`, `export-import`, `migration`, `sync`, `rewind-rescue`, `ecosystem` | **6 / 6 Live** |
| `docs/` | **13** | **26** | `introduction`, `installation`, `quick-start`, `basic-usage`, `backup-guide`, `restore-guide`, `import-export-guide`, `migration-guide`, `sync-guide`, `offline-cli-guide`, `security-guide`, `troubleshooting`, `faq` | **13 / 13 Live** |
| `developers/` | **9** | **18** | `architecture-overview`, `project-structure`, `development-setup`, `contributing`, `contracts-and-formats`, `agent-tools`, `extensions-and-plugins`, `testing-guide`, `release-process` | **9 / 9 Live** |
| **Total** | **32** | **64** | **66 HTML pages** (`dist/sitemap-0.xml`: **64/64** localized URLs) | **32 / 32 Complete** |

Header (`SiteHeader.astro`) and footer (`SiteFooter.astro`) `Changelog` links now route directly to `/<lang>/changelog/` (no temporary `/#compatibility` anchor remains).

---

## 2. Astro 7.5.4 Integration Record

- **Pre-merge branch inspection**:
  - `git merge-base main spike/astro-7-upgrade` = `6dc0e99` (Phase 4C content commit).
  - `main` (`12e780c`) was ahead solely by `audit/astro-upgrade-evaluation.md`, `audit/phase-4c-audit.md`, `scripts/check-governance.mjs`.
  - `spike/astro-7-upgrade` (`6e2bbc0`) was ahead solely by `package.json` (`astro: ^7.5.4`, `engines.node: ^22.23.4 || >=24.0.0`) and `package-lock.json`.
  - Zero overlapping files, zero conflicts, zero Phase 4C content overwritten.
- **Integration commits**:
  - `1e00670` — `git merge --no-ff spike/astro-7-upgrade`
  - `d875fc4` — migrated `src/content.config.ts` from `astro:content` `z` to `import { z } from 'astro/zod'`, removed unused `docs.verticalSliceNote`, updated `footer.noTracking` to Astro 7, amended **ADR-001** in [DECISIONS.md](../.governance/DECISIONS.md), and aligned [PROJECT-CHARTER.md](../.governance/PROJECT-CHARTER.md), [TECHNOLOGY-DECISIONS.md](../architecture/TECHNOLOGY-DECISIONS.md), [SYSTEM-ARCHITECTURE.md](../architecture/SYSTEM-ARCHITECTURE.md), and [DIRECTORY-STRUCTURE.md](../architecture/DIRECTORY-STRUCTURE.md).
  - Homepage plugin compatibility matrix deliberately retains `^22.19.0 || >=24.0.0` because that reflects the main plugin's `engines.node`, distinct from the website build requirement (`^22.23.4 || >=24.0.0`).

---

## 3. Final `npm audit` Report & `svgo@4.1.0` Investigation

Full details live in [dependency-security-audit.md](./dependency-security-audit.md). Neither `npm audit fix --force` nor unapproved overrides were merged into `main`.

| Branch | `critical` | `high` | `moderate` | `low` | `total` | Status |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Previous `main` (`astro@5.18.2`) | 1 | 5 | 2 | 1 | 9 | Superseded |
| **Current `main` (`astro@7.5.4`)** | **0** | **2** | **3** | **0** | **5** | All 13 direct Astro advisories + `sharp` + `zod` v3 + `zod-to-ts` + `esbuild` resolved |
| `spike/svgo-overrides-test` (`3dfb461`) | **0** | **0** | **0** | **0** | **0** | Empirically verified (`svgo.optimize()` on 5 real SVGs + complex selectors, build, smoke, tests); **held on branch pending user approval** |

All 5 residual advisories on `main` trace exclusively to `astro@7.5.4 → svgo@4.1.0` (latest on npm, tracked upstream in `svg/svgo#2349`). Prior to Phase 6 deployment, either upgrade once `svgo` ships `css-select@^7`, or approve merging `spike/svgo-overrides-test` (`3dfb461`).

---

## 4. GitHub Data Sync Script & Unit Test Report

Implemented [sync-github-data.mjs](../scripts/sync-github-data.mjs) (`npm run sync:github`) per **ADR-005** and [DATA-SYNC-ARCHITECTURE.md](../architecture/DATA-SYNC-ARCHITECTURE.md):
- Fetches strictly `GET /repos/xiajiajun516/dsh-config-manager` and `GET /repos/xiajiajun516/dsh-config-manager/releases?per_page=30` (zero npm download API calls, optional least-privilege `GITHUB_TOKEN`, never logged).
- `15_000 ms` timeout, up to 2 retries (`1s`, `3s`) on `502/503/504`/network errors only; **zero retries** on `403/429`.
- Drops `draft: true`, retains `prerelease: true`, sanitizes release bodies (`<script>`, `<iframe>`, `on*=`, `javascript:`/`vbscript:`/`data:text/html`).
- Preserves last valid snapshots (original `fetchedAt`) on failure or empty/malformed responses; emits `status: "unavailable"` only when no valid prior snapshot exists.
- Anti-churn write guard: skips `fetchedAt`-only churn when snapshot is unchanged and `< 3 days` old; emits Release Review Checklist to `GITHUB_STEP_SUMMARY`/stdout on tag changes.
- **Unit test suite** ([sync-github-data.test.ts](../tests/unit/sync-github-data.test.ts)): 6/6 tests passing (`25.2 ms`).
- **Live read-only dry-run** (`node scripts/sync-github-data.mjs --dry-run`): exited `0` (`githubUpdated=false, releasesUpdated=true, githubPreserved=false, releasesPreserved=false`).

---

## 5. GitHub Actions Workflow Security & Gate Audit

All 3 workflows use Node `24`, zero PATs, zero `continue-on-error: true`, zero `permissions: write-all`, verified by `check-ci-gates.mjs` (`[PASS] verified 3 workflow file(s)`):

| Workflow | Trigger | Permissions | Gating & Safety |
| --- | --- | --- | --- |
| [ci.yml](../.github/workflows/ci.yml) | `push`/`pull_request` (`main`), `workflow_dispatch` | `contents: read` | Runs `check-governance`, `check-design-tokens`, `check-bilingual-parity`, all remaining guards, `check:stress`, `typecheck`, `test`, `build`, `check-dist-smoke.mjs` |
| [sync-releases.yml](../.github/workflows/sync-releases.yml) | `cron: '0 2 * * *'`, `workflow_dispatch` | `contents: write` | Runs `sync-github-data.mjs` with default `GITHUB_TOKEN`, verifies with `test` + guards + `build` + smoke, commits **only** `src/data/{github,releases}.json` when changed |
| [deploy-pages.yml](../.github/workflows/deploy-pages.yml) | `push` (`main`), `workflow_dispatch` | `contents: read`, `pages: write`, `id-token: write` | `deploy` job declares `needs: verify-and-build` — blocked if any governance, typecheck, test, build, or smoke check fails |

*(No remote repository created and no deployment executed — Phase 6 remains paused per authorization boundary.)*

---

## 6. SEO & Open Graph Verification Report

- Generated [og-cover.png](../public/images/og-cover.png) (`1200×630`, `103,038 B`, dark slate brand palette + official icon geometry, **zero hardcoded stats or version numbers**) via [generate-og-image.mjs](../scripts/generate-og-image.mjs) and visually inspected with `read_file`.
- Updated `BaseLayout.astro` with `og:image`, `og:image:width="1200"`, `og:image:height="630"`, `og:image:alt`, and `twitter:image`.
- Automated verification in [check-dist-smoke.mjs](../scripts/check-dist-smoke.mjs):
  - PNG IHDR magic signature + exact `1200×630` dimension check: **PASS**.
  - All 64 localized pages carry `<title>`, meta description, canonical URL, `hreflang` trio (`zh-CN`, `en`, `x-default`), `og:title`, `og:description`, `og:url`, `og:locale`, `og:image` (`og-cover.png`), and `twitter:image`: **PASS**.
  - `dist/sitemap-0.xml`: **64/64** localized URLs present: **PASS**.
  - Homepage JSON-LD (`SoftwareApplication`): **PASS** (zero fake ratings or download counts).

---

## 7. Unit Tests, Typecheck, Build & Smoke Check Results

| Check | Result | Details |
| --- | --- | --- |
| `npm run check:governance` | PASS | Updated with `audit/phase-4d-audit.md` and `.governance/external-main-repo-baseline.json` |
| `npm run check:guards` | **8/8 PASS** | Includes `check-ci-gates` (`3 workflow file(s)`) and `check-main-repo-boundary` (`6 baseline note(s)`) |
| `npm run check:stress` | **36/36 PASS** | Includes new `ST-35` (matching external baseline passes) & `ST-36` (diverging dirty file fails) |
| `npm run typecheck` | **PASS** | `46` files · **`0 errors / 0 warnings / 0 hints`** |
| `npm test` | **25/25 PASS** | `6` suites · `351.8 ms` (`0` failed, `0` skipped) |
| `npm run build` | **PASS** | `66` pages built in **`1.29s`**; Pagefind `v1.6.0` indexed `2` languages (`en`, `zh-cn`), **`64` pages**, **`7,103` words** (`0.096s`) |
| `node scripts/check-dist-smoke.mjs` | **PASS** | HTML **`66/66`** · Sitemap **`64/64`** · Local refs **`3,335`** · HTTP 200 **`21/21`** · Errors **`0`** |

---

## 8. Main Repository Boundary & Verified Test-Count Taxonomy

- **Concurrent External Baseline**: Recorded read-only snapshot at `HEAD bf9b81e2` (6 entries, SHA-256 diff hashes) in [external-main-repo-baseline.json](../.governance/external-main-repo-baseline.json) alongside initial `2026-12-29 20:10` observation of 5 Sync V1 removal files. Documented in [DRIFT-PREVENTION.md](../.governance/DRIFT-PREVENTION.md) §5 and enforced by `check-main-repo-boundary.mjs --baseline`.
- **Subsequent Observation**: During final verification (`20:19`), the external sibling session cleanly committed its refactor (`MAIN_HEAD=57dd5daa`, 6 baseline entries resolved externally, `0` new unauthorized dirty files). Website Agent performed **zero writes** to `d:\Projects\personal\dsh-config-manager`.
- **Verified `v0.20.0` File Taxonomy** (aligned across `audit/project-audit.md`, `audit/documentation-audit.md`, `src/content/developers/{en,zh-cn}/{project-structure,testing-guide}.md`, `SITE-SITEMAP.md`, `BILINGUAL-CONTENT-MAP.md`):
  - **Source files**: **`919`** non-test `.ts`/`.tsx` files under `src/` (incl. `3` `.d.ts`; plus `22` `.css` = `941` code/style files; `1,000` non-test files total).
  - **Test files**: **`906`** total (`733` under `src/` + `168` under `tests/` = **`901`** TS test files, plus **`5`** `integrations/*.test.mjs`).
  - **Test cases**: Individual `test()` / `it()` assertions inside those 906 files (run via sharded `scripts/run-tests.mjs`), intentionally not hardcoded.

---

## 9. Git Commit & Branch Status

Branches in `d:\Projects\personal\dsh-config-manager-website`:
- `main` — active Phase 4D baseline (Astro 7.5.4, 32/32 pairs, 66 HTML pages, 3 workflows, OG cover, concurrent baseline guard)
- `spike/astro-7-upgrade` (`6e2bbc0`) — merged cleanly via `--no-ff` (`1e00670`)
- `spike/svgo-overrides-test` (`3dfb461`) — isolated verified zero-vulnerability override spike (NOT merged; awaiting user decision prior to Phase 6)

---

## 10. Pending User Decisions Before Phase 5 / Phase 6

1. **Pre-Phase-6 `svgo` Override Decision**: Merge `spike/svgo-overrides-test` (`3dfb461`) to reach `0/0/0/0` vulnerabilities immediately, or wait for upstream `svg/svgo#2349` release prior to Phase 6?
2. **Proceed to Phase 5**: Authorize full Playwright responsive + interactive E2E testing (`375`/`768`/`1024`/`1440`), `axe-core` WCAG 2.1 AA accessibility scan, external link check, performance check, and pre-deployment audit.
