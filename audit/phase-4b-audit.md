# Phase 4B — Architecture, Search UX, Components & Security Audit

> **Audit Date**: `2026-12-29` · **Scope**: Unified `DocsLayout.astro`, upgraded `SearchModal.astro` + `search-controller.ts`, 4 remaining core components (`Table`, `DocsSidebar`, `TableOfContents`, `ReleaseCard`), `/<lang>/features/` index page, expanded behavioral unit tests, and 9-item `npm audit` classification.

## 1. Completed Architectural Improvements

1. **Unified `DocsLayout.astro` (`src/layouts/DocsLayout.astro`)**: Eliminated 100% of duplicate layout markup across `src/pages/[lang]/docs/[...slug].astro`, `features/[...slug].astro`, and `developers/[...slug].astro`. All three routes now act as thin wrappers assembling collection entries, sidebar groups, and prev/next pagination via pure `src/lib/navigation.ts`.
2. **Completed Remaining 4 Registered Components**:
   - `src/components/ui/Table.astro` (responsive `.table-scroll`, optional caption, sticky header, dense mode, `tabular-nums`).
   - `src/components/docs/DocsSidebar.astro` (sticky `260px` desktop rail + `<Dialog>` mobile drawer with `44×44px` touch target).
   - `src/components/docs/TableOfContents.astro` (sticky `220px` right rail on `≥ 1280px` with `IntersectionObserver` active heading indicator).
   - `src/components/ui/ReleaseCard.astro` (sanitized body, `Latest`/`Pre-release` badges, UTC date formatting, `View on GitHub ↗`).
3. **Upgraded `SearchModal.astro` + `src/lib/search-controller.ts`**:
   - Full WAI-ARIA combobox/listbox (`role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `role="option"`, `aria-selected`).
   - Keyboard navigation: `⌘K`/`Ctrl+K` open, `ArrowDown`/`ArrowUp` wrap-around selection with `scrollIntoView`, `Enter` opens active hit, `Escape` closes & restores focus.
   - Safe `<mark>` highlighting via DOM text nodes (zero raw `innerHTML` injection).
   - Visible `loading`, `empty`, and `dev-unavailable` states, plus monotonic `requestSeq` preventing out-of-order async responses.
   - Double locale isolation: Pagefind `{ filters: { lang } }` + strict `filterHitsByLocale(hits, lang)` URL segment filter.
   - Built client JS size: `5.19 kB` (`2.26 kB` gzip).
4. **Refactored `ThemeToggle.astro`** to consume pure `src/lib/theme.ts` (`parseThemePref`, `resolveEffectiveTheme`), removing duplicated logic.
5. **Built `/<lang>/features/` Index Page** (`src/pages/[lang]/features/index.astro`) using `<Card>`, `<Badge>`, `<Alert>`, and `<Table>`, transparently disclosing Sync 2.0 partial UI and `64 MiB` cap. Updated `SiteHeader.astro` / `SiteFooter.astro` to point `Features` to `/<lang>/features/` with nested active-path highlighting.

## 2. Seed Content Alignment Check vs `docs/BILINGUAL-CONTENT-MAP.md`

| Seed Pair | Order Match | `sourceRef` Match | `sourceHash` | Truthfulness & Caveats |
| --- | --- | --- | --- | --- |
| `docs/{zh-cn,en}/quick-start.md` | `30` (PASS) | `README*, package.json, src/cli/help.ts` (PASS) | `v0.20.0` (PASS) | Covers all 11 CLI commands incl. `doctor`, 20 config sections, DSH `>=0.1.0-rc.6 <0.5.0-0`, Node `^22.19.0 \|\| >=24.0.0`. |
| `features/{zh-cn,en}/backup-restore.md` | `10` (PASS) | `exporter.ts, backup.ts, restore.ts, restore-wal.ts, section-registry.ts` (PASS) | `v0.20.0` (PASS) | Lists all 20 config sections, GFS no-secrets rule, WAL restore, symlink/junction caveat. |
| `developers/{zh-cn,en}/architecture-overview.md` | `10` (PASS) | `docs/architecture/core.md, model-tools.ts, kit.ts` (PASS) | `v0.20.0` (PASS) | Documents all **9** verified model tools (explicitly noting README's stale 5) and `kit.endpoint()` boundary. |

## 3. Verification Results (All Run & Passed)

| Check | Result |
| --- | --- |
| `npm run check:guards` (8 guards on real `src/`, `package.json`, `../dsh-config-manager`) | **PASS** (8/8 passed) |
| `npm run check:stress` | **PASS** (34/34 cases passed) |
| `npm test` (`tests/unit/*.test.ts` — 5 suites) | **PASS** (**18/18 tests passed**, 334ms) |
| `npm run typecheck` (`astro check && tsc --noEmit`) | **PASS** (43 files, **0 errors / 0 warnings / 0 hints**) |
| `npm run build` (Astro 5 + Pagefind v1.6.0) | **PASS** (12 pages built in 1.81s; Pagefind indexed `en` + `zh-cn`, 10 pages, 2,313 words in 0.030s) |
| `node scripts/check-dist-smoke.mjs` | **PASS** (17/17 files, 359/359 local `href`/`src` refs, 15/15 HTTP 200 routes, `pagefind-entry.json` lists both `en` & `zh-cn`, `<aside`/`dcm-toc`/`<table` markers present, 0 errors) |
| Main repo `dsh-config-manager` read-only check | **CLEAN** (zero modifications) |

## 4. Open Items & Decisions Needed

1. **Dependency Security Decision (`audit/dependency-security-audit.md`)**: All 9 `npm audit` entries trace to `astro@5.18.2`; the sole automated fix is a major jump to `astro@7.5.4`. Because this is a pure static site (`output: 'static'`), production runtime exposure is low. Please confirm whether to:
   - **Option A**: Run a controlled ADR-backed Astro 5 → 7 upgrade spike after Phase 4C–4D (before Phase 6 deploy), or
   - **Option B**: Keep `astro@5.18.2` pinned through Phase 4–5 with documented static-only mitigations + Dependabot.
2. **Real Browser Interaction Testing**: SearchModal DOM keyboard flow (`ArrowDown`/`Enter`/`Escape`), responsive layouts (`375 / 768 / 1024 / 1440`), and `axe-core` WCAG checks are scheduled for **Phase 5** with Playwright (unit tests already verify `createSearchController` state machine, wrapping, race protection, highlighting, and locale filtering).
3. **Header `Changelog` / `Community` routes**: Still link to `/#compatibility` and `/#community` until **Phase 4C–4D** add `/<lang>/community/` and `/<lang>/changelog/`.

## 5. Next Stage Plan (Phase 4C)

- Author remaining **5 `features/`**, **12 `docs/`**, and **8 `developers/`** bilingual content pairs (50 markdown files) grounded strictly in `audit/feature-matrix.md` and `docs/BILINGUAL-CONTENT-MAP.md`.
- Build `/<lang>/community/` (GitHub-only channels + verified dual-theme `star-history` / `contributors` SVGs).
- Verify all guards (`check-bilingual-parity`, `check-content-standards`, `check-feature-truthfulness`), unit tests, typecheck, build, Pagefind index, and dist smoke check.
