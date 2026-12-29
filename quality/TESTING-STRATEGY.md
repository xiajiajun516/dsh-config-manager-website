# Testing Strategy — DSH Config Manager Website

> 5-layer testing pyramid covering static governance, type/schema safety, unit logic, built output integrity, and real browser UX/a11y.

## Layer 1: Static Governance & Style Guards (Fast, Zero-Browser)
- `scripts/check-governance.mjs` — verifies governance files, cross-links, tokens spec, 11 UI components, ADR statuses.
- `npm run lint` (`eslint . --max-warnings=0`) — ESLint 10 flat config with `@eslint/js` recommended, typescript-eslint recommended and eslint-plugin-astro flat recommended over `src/**/*.{ts,astro}`, `scripts/**/*.mjs`, `tests/**/*.ts`, `tests/e2e/**/*.mjs`, `playwright.config.ts`, `eslint.config.js` and `astro.config.mjs` (G3; zero warnings allowed; ADR-009). Type-aware checking remains with `astro check` + `tsc`.
- `scripts/guards/check-design-tokens.mjs` — bans raw hex/rgb values outside `src/styles/tokens.css`.
- `scripts/guards/check-bilingual-parity.mjs` — enforces 1:1 `zh-cn` ↔ `en` content files, frontmatter `sourceHash`, and UI key completeness.

## Layer 2: Compiler, Schema & Index Verification
- `astro check` + `tsc --noEmit` — catches type errors, broken component props, invalid locale keys.
- `astro build` — runs Zod frontmatter validation across all Content Collections (`features`, `docs`, `developers`).
- `pagefind --site dist` — confirms bilingual search index generates without errors.

## Layer 3: Unit Tests (`node:test`)
Target pure deterministic logic under `src/lib/`, `src/i18n/`, and `scripts/`:
- Locale routing (`getLocaleFromPath`, `switchLocalePath`, unsupported-locale fallback to `en`).
- Base-path prefixing (`withBase` under `/dsh-config-manager-website/`).
- Browser language preference matching (`zh`, `zh-CN`, `zh-TW`, `en-US`, `fr-FR`, empty).
- GitHub snapshot validator & graceful degradation (`ok` vs `unavailable` vs rate-limit preserve).
- Release markdown rendering safety (strips unsafe script/event markup).
- Release digest localization: exact tag coverage/order against `releases.json`, both locales present, equal highlight counts, English digests free of Chinese/CJK punctuation, Chinese digests contain Chinese, and curated entries take precedence over the dev fallback (`tests/unit/github.test.ts`; Phase 5.2).

## Layer 4: Built-Output Integrity & Link Verification
- Inspect built `dist/` for:
  - Expected pages in both `/zh-cn/` and `/en/`.
  - Presence of `sitemap-index.xml`, `robots.txt`, `404.html`, and `pagefind/`.
  - Valid `<title>`, `<meta name="description">`, `<link rel="canonical">`, and bidirectional `hreflang` on every localized page.
  - Zero broken internal links, missing images, or wrong subpath prefixes.
  - External link verification (reporting real failures explicitly without faking success).
- `scripts/check-dist-smoke.mjs` additionally validates canonical/hreflang/OG/Twitter URL accuracy, title/description uniqueness, `robots.txt`, sitemap↔page consistency, OG image dimensions, JSON-LD, HTTP 200 subpath routes, and build-output security (no external scripts/styles/images, no iframes/event-handler attributes/dangerous URL schemes/source maps).
- `scripts/check-dist-smoke.mjs` also requires every release in `src/data/releases.json` to have an EN and zh-CN detail page (`/<lang>/changelog/<tag>/` with full body container and page H1) and a link from both Changelog indexes; the expected totals are 126 HTML pages / 124 localized sitemap URLs.
- `scripts/check-external-links.mjs` (`npm run check:links`) verifies every unique external link in `dist/` (redirects followed, 429/5xx retried twice) and fails on broken links or third-party subresources; JSON report at `test-results/external-links.json`.

## Layer 5: Playwright Browser E2E, Responsive & Accessibility
Run against built `dist/` served under the **real GitHub Pages subpath** (`/dsh-config-manager-website/`):
1. **Language detection & persistence**: fresh browser with `zh-CN` routes to `/zh-cn/`; `en-US` / `ja-JP` routes to `/en/`; manual switch jumps to paired counterpart page and persists across reloads.
2. **Theme switching**: respects OS `prefers-color-scheme` default; toggles Light / Dark / System; persists across reloads with zero console errors.
3. **Search flow**: `⌘K`/`Ctrl+K` opens modal; English query matches English docs; Chinese query matches Chinese docs; arrow keys + `Enter` navigate; empty query/no-match shows localized empty state.
4. **Interactive controls**: Code copy button updates feedback; Tabs switch via click & keyboard; mobile menu & docs sidebar drawer open/close cleanly.
5. **Responsive matrix**: `375×812` (Mobile), `768×1024` (Tablet), `1024×768` (Laptop), `1440×900` (Desktop) — assert `scrollWidth <= innerWidth` on all core pages.
6. **Accessibility (`axe-core`)**: 0 critical / 0 serious WCAG 2.1 AA violations in both Light and Dark themes on core pages.
7. **Console/network hygiene**: Zero uncaught JS exceptions, zero failed local asset requests (HTTP ≥ 400).

**Phase 5 / 5.1 implementation (`2026-12-29`)**: `@playwright/test@^1.66.1` (Chromium project) + `@axe-core/playwright@^4.14.1`; configuration in `playwright.config.ts`; static subpath server in `tests/e2e/serve-dist.mjs`; specs under `tests/e2e/`: `site.spec.ts` (routes, header navigation, 404, Changelog index with summaries/highlights/detail links, every release detail page in both locales, full notes and safe release links), `language.spec.ts` (root detection, persistence, deep-route switching), `search.spec.ts` (English/Chinese results, keyboard navigation, Escape, empty state, release-note search resolving to detail pages), `theme.spec.ts` (system follow, manual persistence, aria-checked), `responsive.spec.ts` (375/768/1024/1440 matrix including Changelog index and release detail pages, menus, dialogs, tables, code blocks, footer, touch targets), `a11y.spec.ts` (axe tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` in light/dark including release detail pages plus open search dialog; heading/alt/H1 structure; 320px WCAG 1.4.10 reflow checks), `keyboard.spec.ts` (skip link, theme menu arrows, focus trap, Tabs, copy button, mobile navigation and docs drawer), `performance.spec.ts` (asset inventory budgets, lab LCP/CLS/TTFB incl. the largest release detail page, zero third-party requests). Commands: `npm run test:e2e` (builds then runs), `npx playwright test` (runs against existing `dist/`). Artifacts: `playwright-report/` (HTML, git-ignored) and `test-results/` (`results.json`, `phase5-assets.json`, `phase5-lab-metrics.json`). Automated axe results are supplemented by scripted keyboard/focus checks and manual review; they are **not** a full WCAG 2.1 AA certification (no screen-reader or real-device testing).
