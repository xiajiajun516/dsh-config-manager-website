# Phase 4A — Vertical Slice Internal Audit

> **Audit Date**: `2026-12-29` · **Scope**: Astro 5 engineering initialization & bilingual Homepage Vertical Slice (10 built HTML routes: `/`, `/404.html`, `/zh-cn/`, `/en/`, plus 3 paired seed pages).

## 1. Architecture & Governance Audit

| Dimension | Status | Findings & Evidence |
| --- | --- | --- |
| **Astro 5 + TS Strict** | **PASS** | `astro check` (31 files): `0 errors, 0 warnings, 0 hints`. `tsc --noEmit`: PASS. |
| **Design Token Compliance** | **PASS** | `check-design-tokens.mjs`: `0` raw color literals outside `src/styles/tokens.css`. |
| **Component Reuse & Allowlist** | **PASS** | `check-component-reuse.mjs`: all 15 `src/components/ui/*.astro` files are registered in `design/COMPONENT-CONTRACTS.md`; zero inline style hacks in `pages/`. |
| **Bilingual Parity** | **PASS** | `check-bilingual-parity.mjs`: 3/3 seed content pairs + 100% matching `zh-cn`/`en` keys in `src/i18n/ui.ts` + identical `sourceHash: v0.20.0`. |
| **Content Standards** | **PASS** | `check-content-standards.mjs`: `kebab-case` names, required 9 frontmatter fields, H2–H3 hierarchy, labeled code fences. |
| **ADR & Stack Lock** | **PASS** | `check-adr-constraints.mjs`: sequential `ADR-001..006`, approved Astro 5 + `@astrojs/sitemap` + `pagefind` + `typescript` stack only. |
| **Main Repo Read-Only Boundary** | **PASS** | `check-main-repo-boundary.mjs`: `dsh-config-manager` completely clean (`git status --short` empty); assets copied read-only with provenance in `public/images/PROVENANCE.md`. |
| **Feature Truthfulness** | **PASS** | `check-feature-truthfulness.mjs`: zero Discord links, zero npm download stats, zero placeholders, accurate 9 model tools / 11 CLI commands / 20 config sections. |
| **Stress Test Re-run** | **PASS** | `node scripts/run-stress-test.mjs`: `34/34` adversarial & compliant cases passed. |
| **Governance Integrity** | **PASS** | `check-governance.mjs`: `7/7` checks passed, `214` relative markdown links valid. |

## 2. Verification Outputs Summary

- **Unit tests (`npm test`)**: `9/9 pass` (`tests/unit/routing.test.ts` + `tests/unit/github.test.ts`, 169ms).
- **Typecheck (`npm run typecheck`)**: `0 errors, 0 warnings, 0 hints` (31 files).
- **Build + Pagefind (`npm run build`)**: `10` HTML pages + `sitemap-index.xml` built in `1.52s`; Pagefind v1.6.0 indexed `2` languages (`en`, `zh-cn`), `8` content pages (`/` and `404.html` cleanly excluded), `2,202` words in `0.030s`.
- **Dist Integrity & Subpath HTTP Smoke (`node scripts/check-dist-smoke.mjs`)**: `14/14` expected files present, `265/265` local `href`/`src` refs resolved under `/dsh-config-manager-website/`, `13/13` HTTP `200` routes, `0` errors.

## 3. Visual, UX & Honest Self-Critique (Issues Found / Deferred)

1. **Duplicate seed route template**: `src/pages/[lang]/docs/[...slug].astro`, `features/[...slug].astro`, and `developers/[...slug].astro` currently share identical layout markup. **Phase 4B action**: extract a single shared `src/layouts/DocsLayout.astro` with `DocsSidebar` + `TableOfContents` + Prev/Next navigation so there is zero layout duplication.
2. **Search modal keyboard navigation**: `SearchModal.astro` supports `⌘K`/`Ctrl+K`, lazy Pagefind loading, active-locale filtering, and `Esc` dismiss, but does not yet implement ArrowUp/ArrowDown highlight traversal across search results. **Phase 4B action**: add ArrowUp/ArrowDown + `Enter` selection.
3. **Header anchor placeholders**: `Changelog` and `Community` nav links currently point to `/#compatibility` and `/#community` anchors so zero links 404 in Phase 4A. **Phase 4C–4D action**: switch to dedicated `/<lang>/changelog/` and `/<lang>/community/` routes.
4. **Deferred UI components**: `Table.astro`, `ReleaseCard.astro`, `DocsSidebar.astro`, and `TableOfContents.astro` will be built in **Phase 4B** right before expanding content in Phase 4C.
5. **`npm audit` notice from `npm install`**: `npm install` reported 9 vulnerabilities in transitive packages (no runtime backend; static build tooling). **Phase 5 action**: inspect `npm audit` tree, apply non-breaking fixes where available, and document any upstream dev-only advisories transparently.
6. **Note on `astro check` vs `src/data/github.json` import attribute**: Node 24 native test execution required `with { type: 'json' }` on `import rawGitHub from '../data/github.json'`. Fixed in `src/lib/github.ts`; both `node --test` and Astro/Vite build pass cleanly.
7. **Visual browser inspection pending**: Live rendered screenshots & Playwright responsive checks (`375 / 768 / 1024 / 1440`) + `axe-core` audit are scheduled in **Phase 5** (not yet claimed as browser-verified in Phase 4A).

## 4. Next Stage Plan (Phase 4B)

- Extract shared `DocsLayout.astro` (removing duplication across the 3 `[...slug].astro` routes).
- Implement `Table.astro`, `DocsSidebar.astro`, `TableOfContents.astro`, and `ReleaseCard.astro`.
- Upgrade `SearchModal.astro` with full ArrowUp/ArrowDown + `Enter` keyboard navigation and highlighted excerpts.
- Build `/<lang>/features/` index page and verify clean reusable layout structure before generating all remaining content pairs in Phase 4C.
