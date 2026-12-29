# System Architecture — DSH Config Manager Website

> Defines the frontend architecture, component boundaries, content pipeline, i18n routing, data-fetching strategy, GitHub API policy, deployment, SEO, and search architecture.
> **Core Rule**: Do NOT alter any pillar defined here without an `Accepted` ADR in [`.governance/DECISIONS.md`](../.governance/DECISIONS.md).

## 1. High-Level Architecture

```text
Upstream Main Repo (READ-ONLY)        GitHub REST API (Build-time / Scheduled)
xiajiajun516/dsh-config-manager       /repos/... & /releases
            │                                      │
            ▼ (verified audit & assets)            ▼ (scripts/sync-github-data.mjs)
    src/content/{zh-cn,en}/                src/data/{github,releases}.json
            │                                      │
            └──────────────┬───────────────────────┘
                           ▼
        Astro 7 SSG (TypeScript strict + astro/zod Content Collections)
        ├── Pure Layered CSS (--dcm-* tokens, Light/Dark/System)
        ├── Shiki dual-theme syntax highlighting
        ├── Sitemap + Canonical + hreflang + Open Graph + JSON-LD
        └── Output: dist/
                           │
                           ▼ (post-build)
           Pagefind Static Bilingual Search Index (CJK + EN)
                           │
                           ▼ (quality gates pass)
        GitHub Actions → GitHub Pages (/dsh-config-manager-website/)
```

## 2. Frontend Architecture

- **Framework**: Astro 7 (`^7.5.4`, Vite 8 / Rolldown, Shiki 4) generating pure static HTML/CSS with zero client JavaScript by default. Website build requires Node.js `^22.23.4 || >=24.0.0` (CI pinned to Node `24`).
- **Interactive islands / scripts**: Minimal vanilla TypeScript modules bundled by Astro strictly for:
  1. Theme preference (`system | light | dark`, no-FOUC head script + dropdown control).
  2. Root language detection & manual locale persistence (`localStorage` key `dcm-lang`).
  3. Search modal (`⌘K` / `Ctrl+K`) loading Pagefind lazily on open.
  4. Code block copy-to-clipboard buttons.
  5. Accessible `Tabs`, `Dropdown`, `Dialog` lightbox, and mobile navigation/sidebar drawers.
- No React/Vue/SPA hydration runtime is shipped for static content pages.

## 3. Page vs Layout vs Component Boundaries

| Layer | Directory | Responsibility | Forbidden |
| --- | --- | --- | --- |
| **Routes / Pages** | `src/pages/` | Bind URLs, query Content Collections/data snapshots, pass typed props to Layouts/Sections. | Inline CSS values, duplicated UI markup, raw API fetches. |
| **Layouts** | `src/layouts/` | Page shells (`BaseLayout`, `DocsLayout` — feature and developer detail pages use `DocsLayout`), HTML `<head>`, SEO tags, landmarks, header/footer assembly. | Hardcoded locale strings (use `src/i18n/ui.ts`). |
| **Sections** | `src/components/sections/` | Homepage/community/changelog composite blocks built exclusively from UI primitives. | Inventing custom button/card/alert styles. |
| **UI Primitives** | `src/components/ui/` | Reusable locked primitives defined in [`design/UI-COMPONENTS.md`](../design/UI-COMPONENTS.md). | Page-specific copy or route coupling. |
| **Content** | `src/content/` | Validated bilingual Markdown/MDX documents. | Raw HTML script tags or unverified claims. |
| **Data & Helpers** | `src/data/`, `src/lib/`, `src/i18n/` | Typed snapshots, URL/base-path helpers, localized dictionary & route pairing logic. | Side-effecting network calls inside browser code. |

## 4. Content Management

- Three Astro Content Collections defined in `src/content.config.ts`: `features`, `docs`, `developers`.
- Strict Zod schema (`import { z } from 'astro/zod'`) enforcing every required frontmatter field from [`docs/DOCUMENTATION-STANDARDS.md`](../docs/DOCUMENTATION-STANDARDS.md) §4 (`title`, `description`, `lang`, `section`, `order`, `status`, `lastVerified`, `sourceRef`, `sourceHash`).
- Invalid frontmatter fails the build immediately.

## 5. Multi-Language Architecture (ADR-003)

- Symmetric URLs: `/zh-cn/<path>` and `/en/<path>`.
- Root `/` renders a minimal redirect page reading `localStorage('dcm-lang')` → `navigator.languages` (`zh*` → `zh-cn`, else `en`) with `<noscript>` links to both languages.
- All navigation, button labels, aria-labels, search UI, footer text, and error messages originate in `src/i18n/ui.ts` (typed identically across both locales).
- `src/i18n/routing.ts` centralizes `getLocaleFromPath()`, `switchLocalePath()`, and `withBase()`.

## 6. Data Fetching & GitHub API Strategy (ADR-005 Accepted)

- **No unauthenticated browser API polling**: Visitors never trigger live GitHub API calls on page load.
- **Snapshot script**: `scripts/sync-github-data.mjs` fetches repository metadata (`stargazers_count`, `forks_count`, `latestRelease`) and published releases from `api.github.com` daily (`0 2 * * *` UTC) and on manual dispatch via `.github/workflows/sync-releases.yml` (using least-privilege `GITHUB_TOKEN`).
- **Scope**: GitHub Stars, Forks, Latest Release, Latest Version, and Release Date only — **no npm download counts** in Phase 1–6.
- **Output**: Writes deterministic JSON snapshots to `src/data/github.json` and `src/data/releases.json`, recording `fetchedAt` ISO timestamp and `source` status.
- **Resilience**: On HTTP 403/429 rate limits or network failures, preserves the last valid snapshot (or marks data `unavailable` so UI hides missing counts gracefully). Never fabricates numbers.
- **Detailed spec**: See [`DATA-SYNC-ARCHITECTURE.md`](DATA-SYNC-ARCHITECTURE.md) and [`SITE-SITEMAP.md`](SITE-SITEMAP.md).

## 7. Deployment Architecture

- Hosting: **GitHub Pages** free tier (`https://xiajiajun516.github.io/dsh-config-manager-website/`).
- Astro config: `site: 'https://xiajiajun516.github.io'`, `base: '/dsh-config-manager-website'`, `trailingSlash: 'always'`.
- Deployed solely by `.github/workflows/deploy-pages.yml` after the `verify-and-build` job (governance, guards, stress, typecheck, unit tests, build, smoke, external links, Playwright/axe tests) passes; the deploy job declares `needs: verify-and-build`.
- Workflows pin every GitHub Action to a full 40-character commit SHA; `pages: write` and `id-token: write` are scoped to the `deploy` job only (`check-ci-gates.mjs`, stress cases ST-37/ST-38). No deployment has been executed yet (Phase 6).
- Includes custom `404.html` with base-path-aware links back to `/zh-cn/` and `/en/`.

## 8. SEO Architecture

- Unique localized `<title>` and `<meta name="description">` per page.
- Open Graph (`og:title`, `og:description`, `og:type`, `og:url`, `og:image`, `og:locale`) and Twitter card tags.
- Canonical `<link rel="canonical">` pointing to the full GitHub Pages URL.
- Bidirectional `<link rel="alternate" hreflang="zh-CN">`, `hreflang="en"`, and `hreflang="x-default"` (pointing to English fallback).
- `@astrojs/sitemap` generating `sitemap-index.xml` and `public/robots.txt` referencing the sitemap.
- JSON-LD `SoftwareApplication` structured data on homepage (strictly using verified repository facts — zero fake ratings/downloads).

## 9. Search Architecture

- **Pagefind** indexes the generated `dist/` HTML immediately after `astro build`.
- Only main content regions marked with `data-pagefind-body` are indexed (excluding header, footer, sidebar, and nav noise).
- Pages tag `data-pagefind-filter="lang:zh-cn"` or `lang:en` so the search modal shows results strictly in the active language.
- Supports both Chinese (CJK segmentation) and English full-text queries across titles, headings, and body copy with keyboard navigation (`⌘K` / `Ctrl+K`, Arrow keys, `Enter`, `Esc`).

## 10. Testing & CI Automation (Phase 5)

- **Unit (`npm test`)**: `node:test` under `tests/unit/` covers i18n routing, navigation, GitHub snapshot validation/sanitization, the GitHub sync script, the search controller and theme preference logic.
- **Governance**: `node scripts/check-governance.mjs`, the 8 guards in `scripts/guards/`, and `scripts/run-stress-test.mjs` (38 adversarial/compliant cases in Phase 5).
- **Built output & SEO**: `scripts/check-dist-smoke.mjs` validates all 126 HTML pages, the sitemap localized URL set (124), robots.txt, canonical/hreflang/OG/Twitter tags, title/description uniqueness, OG image dimensions, JSON-LD, local refs, HTTP 200 routes, per-release detail page completeness (30 tags × 2 locales), absence of external resources/event-handler attributes/source maps in build output, and Pagefind languages.
- **Browser (`npm run test:e2e`)**: Playwright 1.66.1 (Chromium) serves `dist/` under `/dsh-config-manager-website/` via `tests/e2e/serve-dist.mjs`; specs cover E2E flows, language/theme/search/keyboard behavior, the 375/768/1024/1440 responsive matrix, skip-link/focus/dialog keyboard checks, axe-core WCAG 2.1 AA scans in light/dark themes (zero critical/serious allowed), and lab performance/asset-budget checks. Reports are written to `playwright-report/` and `test-results/` (git-ignored).
- **External links (`npm run check:links`)**: `scripts/check-external-links.mjs` checks every unique external link in `dist/` (180 links in Phase 5) and fails on broken links or third-party subresources.
- **CI integration**: `ci.yml` and the `deploy-pages.yml` verification job run governance, guards, stress, typecheck, unit tests, build, smoke, external links and Playwright tests. `sync-releases.yml` runs the sync script, tests/guards/build/smoke, and commits only snapshot data changes.
