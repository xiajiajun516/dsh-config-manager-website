# Website Sitemap & URL Contract

> **Phase 2 Deliverable** · **Base Origin**: `https://xiajiajun516.github.io/dsh-config-manager-website/`
> **Routing Rule (ADR-003)**: Symmetric `/zh-cn/` and `/en/` URL trees, `trailingSlash: 'always'`, zero orphaned single-language pages.

## 1. Route Summary

| Route Group | Pairs | Localized Pages | Special / System | Total Routes |
| --- | ---: | ---: | ---: | ---: |
| System / Root | — | — | `/` (language detector), `/404.html` | **2** |
| Hub & Special Pages | 4 | 8 | — | **8** |
| `features/` Collection | 6 | 12 | — | **12** |
| `docs/` Collection | 13 | 26 | — | **26** |
| `developers/` Collection | 9 | 18 | — | **18** |
| Changelog release details (generated from `src/data/releases.json`) | 30 | 60 | — | **60** |
| **Total HTML Routes** | **62** | **124** | **2** | **126** |

Machine endpoints generated at build time:
- `/dsh-config-manager-website/sitemap-index.xml` (`@astrojs/sitemap`)
- `/dsh-config-manager-website/robots.txt`
- `/dsh-config-manager-website/pagefind/*` (static CJK + EN search index)

## 2. Complete Route & URL Matrix

*(All paths below are relative to `/dsh-config-manager-website/`.)*

### 2.1 System & Hub Routes

| Route Key | ZH-CN URL | EN URL | Type | Priority |
| --- | --- | --- | --- | ---: |
| Root Redirect | `/` (detects `localStorage('dcm-lang')` → `navigator.languages`, fallback `/en/`) | — | Smart Redirect | — |
| 404 | `/404.html` (bilingual links to `/zh-cn/` and `/en/`) | — | Error Page | — |
| Home | `/zh-cn/` | `/en/` | Hub | `1.0` |
| Features Index | `/zh-cn/features/` | `/en/features/` | Hub | `0.9` |
| Changelog | `/zh-cn/changelog/` | `/en/changelog/` | Synced Releases | `0.8` |
| Changelog release detail | `/zh-cn/changelog/<tag>/` | `/en/changelog/<tag>/` | Full release notes (30 tags per locale) | `0.5` |
| Community | `/zh-cn/community/` | `/en/community/` | GitHub-Only Hub | `0.7` |

Changelog release detail pages are generated statically from `src/data/releases.json` (ADR-008): `src/pages/[lang]/changelog/[tag].astro` renders one page per release tag per locale using the tag verbatim in the path (for example `/en/changelog/v0.20.0/`). The index at `/<lang>/changelog/` remains the canonical chronological entry point and links to every detail page; index pages show version, publication date, a localized summary and key updates, while detail pages carry the complete sanitized release body, canonical/`hreflang`/Open Graph metadata, and Pagefind indexing (`data-pagefind-body`).

### 2.2 Features Collection (`src/content/features/{zh-cn,en}/`)

| Order | Slug | ZH-CN URL | EN URL | Upstream Status |
| ---: | --- | --- | --- | --- |
| 10 | `backup-restore` | `/zh-cn/features/backup-restore/` | `/en/features/backup-restore/` | `Implemented` |
| 20 | `export-import` | `/zh-cn/features/export-import/` | `/en/features/export-import/` | `Implemented` |
| 30 | `migration` | `/zh-cn/features/migration/` | `/en/features/migration/` | `Implemented` |
| 40 | `sync` | `/zh-cn/features/sync/` | `/en/features/sync/` | `Implemented` (notes `Partial` v2 diff/restore UI) |
| 50 | `rewind-rescue` | `/zh-cn/features/rewind-rescue/` | `/en/features/rewind-rescue/` | `Implemented` |
| 60 | `ecosystem` | `/zh-cn/features/ecosystem/` | `/en/features/ecosystem/` | `Implemented` |

### 2.3 Docs Collection (`src/content/docs/{zh-cn,en}/`)

| Order | Slug | ZH-CN URL | EN URL | Audience |
| ---: | --- | --- | --- | --- |
| 10 | `introduction` | `/zh-cn/docs/introduction/` | `/en/docs/introduction/` | Ordinary / All |
| 20 | `installation` | `/zh-cn/docs/installation/` | `/en/docs/installation/` | Ordinary / All |
| 30 | `quick-start` | `/zh-cn/docs/quick-start/` | `/en/docs/quick-start/` | Ordinary / All |
| 40 | `basic-usage` | `/zh-cn/docs/basic-usage/` | `/en/docs/basic-usage/` | Ordinary |
| 50 | `backup-guide` | `/zh-cn/docs/backup-guide/` | `/en/docs/backup-guide/` | Ordinary / Advanced |
| 60 | `restore-guide` | `/zh-cn/docs/restore-guide/` | `/en/docs/restore-guide/` | Ordinary / Advanced |
| 70 | `import-export-guide` | `/zh-cn/docs/import-export-guide/` | `/en/docs/import-export-guide/` | Advanced |
| 80 | `migration-guide` | `/zh-cn/docs/migration-guide/` | `/en/docs/migration-guide/` | Advanced |
| 90 | `sync-guide` | `/zh-cn/docs/sync-guide/` | `/en/docs/sync-guide/` | Advanced |
| 100 | `offline-cli-guide` | `/zh-cn/docs/offline-cli-guide/` | `/en/docs/offline-cli-guide/` | Advanced / Rescue |
| 110 | `security-guide` | `/zh-cn/docs/security-guide/` | `/en/docs/security-guide/` | All |
| 120 | `troubleshooting` | `/zh-cn/docs/troubleshooting/` | `/en/docs/troubleshooting/` | All |
| 130 | `faq` | `/zh-cn/docs/faq/` | `/en/docs/faq/` | All |

*(Note: `/<lang>/docs/` redirects or renders the `introduction` index page — single canonical target: `/<lang>/docs/introduction/` linked from header navigation, avoiding duplicate thin index content.)*

### 2.4 Developers Collection (`src/content/developers/{zh-cn,en}/`)

| Order | Slug | ZH-CN URL | EN URL | Focus |
| ---: | --- | --- | --- | --- |
| 10 | `architecture-overview` | `/zh-cn/developers/architecture-overview/` | `/en/developers/architecture-overview/` | Layered host/client/CLI design |
| 20 | `project-structure` | `/zh-cn/developers/project-structure/` | `/en/developers/project-structure/` | Verified module map (`src/` & `tests/`) |
| 30 | `development-setup` | `/zh-cn/developers/development-setup/` | `/en/developers/development-setup/` | Local build, Node 22/24, `--legacy-peer-deps` |
| 40 | `contributing` | `/zh-cn/developers/contributing/` | `/en/developers/contributing/` | Branching, PR rules, doc/test expectations |
| 50 | `contracts-and-formats` | `/zh-cn/developers/contracts-and-formats/` | `/en/developers/contracts-and-formats/` | Bundle v1, Sync v1/v2, 20 sections, compat matrix |
| 60 | `agent-tools` | `/zh-cn/developers/agent-tools/` | `/en/developers/agent-tools/` | All **9** verified model tools & hard boundaries |
| 70 | `extensions-and-plugins` | `/zh-cn/developers/extensions-and-plugins/` | `/en/developers/extensions-and-plugins/` | `dsh.dataDirs` v3 & `custom-data.json` integration |
| 80 | `testing-guide` | `/zh-cn/developers/testing-guide/` | `/en/developers/testing-guide/` | `node:test`, 906 test files (901 TS + 5 `.mjs`), `check:all` gates |
| 90 | `release-process` | `/zh-cn/developers/release-process/` | `/en/developers/release-process/` | Tagging, CHANGELOG gate, npm OIDC, GitHub Release |

*(Header `Developers` link routes directly to `/<lang>/developers/architecture-overview/`.)*

## 3. SEO Metadata Contract

| Metadata Element | Rule / Pattern |
| --- | --- |
| `<title>` | Home: `DSH Config Manager — <localized tagline>` · Subpages: `<Page Title> · DSH Config Manager` (target ≤ 65 chars) |
| `<meta name="description">` | Unique per page, factual summary, target `80–160` chars (EN) / `40–100` chars (ZH) |
| `<link rel="canonical">` | `https://xiajiajun516.github.io/dsh-config-manager-website/<lang>/<route>/` |
| `<link rel="alternate" hreflang>` | Every localized page outputs **3 tags**: `hreflang="zh-CN"`, `hreflang="en"`, and `hreflang="x-default"` (pointing to `/en/...`) |
| Open Graph | `og:type` (`website` / `article`), `og:site_name`, `og:title`, `og:description`, `og:url`, `og:locale` (`zh_CN` / `en_US`), `og:image` (`1200×630` PNG, no hardcoded stats) |
| Twitter Card | `twitter:card="summary_large_image"` |
| JSON-LD (`SoftwareApplication`) | Rendered on **Homepage only**: `name`, `operatingSystem: "Windows, macOS, Linux"`, `applicationCategory: "DeveloperApplication"`, `license: "MIT"`, `softwareVersion` (from `github.json`), `codeRepository` — **zero fake `aggregateRating` or download counts** |
| `robots.txt` | Allow all crawlers; point `Sitemap:` to `https://xiajiajun516.github.io/dsh-config-manager-website/sitemap-index.xml` |
| Search Indexing | `data-pagefind-body` placed strictly on `<article>` / main content; `data-pagefind-filter="lang:<locale>"`; root `/` and `404.html` excluded |
