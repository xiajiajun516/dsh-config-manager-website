# Testing Strategy — DSH Config Manager Website

> 5-layer testing pyramid covering static governance, type/schema safety, unit logic, built output integrity, and real browser UX/a11y.

## Layer 1: Static Governance & Style Guards (Fast, Zero-Browser)
- `scripts/check-governance.mjs` — verifies governance files, cross-links, tokens spec, 11 UI components, ADR statuses.
- `scripts/check-css-tokens.mjs` (Phase 4–5) — bans raw hex/rgb values outside `src/styles/tokens.css`.
- `scripts/check-translations.mjs` (Phase 4–5) — enforces 1:1 `zh-cn` ↔ `en` content files, frontmatter `sourceHash`, and UI key completeness.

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

## Layer 4: Built-Output Integrity & Link Verification
- Inspect built `dist/` for:
  - Expected pages in both `/zh-cn/` and `/en/`.
  - Presence of `sitemap-index.xml`, `robots.txt`, `404.html`, and `pagefind/`.
  - Valid `<title>`, `<meta name="description">`, `<link rel="canonical">`, and bidirectional `hreflang` on every localized page.
  - Zero broken internal links, missing images, or wrong subpath prefixes.
  - External link verification (reporting real failures explicitly without faking success).

## Layer 5: Playwright Browser E2E, Responsive & Accessibility
Run against built `dist/` served under the **real GitHub Pages subpath** (`/dsh-config-manager-website/`):
1. **Language detection & persistence**: fresh browser with `zh-CN` routes to `/zh-cn/`; `en-US` / `ja-JP` routes to `/en/`; manual switch jumps to paired counterpart page and persists across reloads.
2. **Theme switching**: respects OS `prefers-color-scheme` default; toggles Light / Dark / System; persists across reloads with zero console errors.
3. **Search flow**: `⌘K`/`Ctrl+K` opens modal; English query matches English docs; Chinese query matches Chinese docs; arrow keys + `Enter` navigate; empty query/no-match shows localized empty state.
4. **Interactive controls**: Code copy button updates feedback; Tabs switch via click & keyboard; mobile menu & docs sidebar drawer open/close cleanly.
5. **Responsive matrix**: `375×812` (Mobile), `768×1024` (Tablet), `1024×768` (Laptop), `1440×900` (Desktop) — assert `scrollWidth <= innerWidth` on all core pages.
6. **Accessibility (`axe-core`)**: 0 critical / 0 serious WCAG 2.1 AA violations in both Light and Dark themes on core pages.
7. **Console/network hygiene**: Zero uncaught JS exceptions, zero failed local asset requests (HTTP ≥ 400).
