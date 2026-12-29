# Technology Decisions & Stack Lock

> Records the candidate comparison matrix, final locked stack, rationale, and dependency admission policy.
> **Rule**: Replacing any core framework, styling architecture, search engine, or hosting platform without an `Accepted` ADR in [`.governance/DECISIONS.md`](../.governance/DECISIONS.md) is strictly prohibited.

## 1. Candidate Evaluation Matrix

Evaluated for DSH Config Manager's dual goal: **Product Website + Bilingual Documentation + Developer Portal + Community Hub**, hosted free on GitHub Pages.

| Criterion | Option A: Astro 7 + Layered CSS Tokens + Pagefind (Selected) | Option B: Astro + Starlight | Option C: VitePress | Option D: Docusaurus |
| --- | --- | --- | --- | --- |
| **Development Complexity** | Low–Medium (clean Astro components + own small CSS system) | Low for docs; High when heavily customizing landing/hub | Low for docs; Medium–High for bespoke product landing | Medium (React + plugin config + swizzling) |
| **Build Speed** | Very fast (static SSG, zero heavy SPA bundling) | Fast | Very fast (Vite) | Moderate–Slow (Webpack/Rspack + React hydration) |
| **SEO** | Excellent (pure static HTML, full control over OG/`hreflang`/JSON-LD) | Excellent | Good (static + SPA hydration) | Good |
| **Documentation Support** | Strong (Content Collections + Zod + MDX + Shiki) | Built-in out of the box | Built-in out of the box | Built-in + multi-version plugin |
| **Bilingual Support (`zh-CN`/`en`)** | Explicit 1:1 symmetric routing + Zod + custom parity check | Built-in i18n | Built-in i18n | Built-in i18n (heavier locale folders) |
| **Design System Freedom** | Complete (`--dcm-*` tokens with zero theme fighting) | Constrained by Starlight's `--sl-*` styling | Constrained by VitePress theme tokens | Constrained by Infima CSS overrides |
| **GitHub Pages Deployment** | First-class (`@astrojs/sitemap`, `actions/deploy-pages`) | First-class | First-class | First-class |
| **Client JS Weight** | Minimal (near-zero JS for docs, tiny vanilla TS islands) | Low | Medium (Vue runtime) | Heavy (React runtime + theme JS) |
| **Long-Term Maintenance** | Very low (small surface, strict types, zero CSS-in-JS churn) | Low (tied to Starlight upgrades) | Low (tied to VitePress upgrades) | Medium (frequent plugin/React churn) |

### Decision Summary (**ADR-001**)

**Selected: Option A — Astro 7 (`^7.5.4`, Vite 8 / Rolldown, Shiki 4) + TypeScript (`strict`) + Markdown/MDX Content Collections (`astro/zod`) + Pure Layered CSS Design Tokens (`--dcm-*`) + Pagefind + GitHub Actions/Pages.**

Why Option A wins over Starlight/VitePress/Docusaurus:
- Delivers a **genuine bespoke Product Website + Developer Portal + Community Hub** without fighting opinionated docs-theme CSS overrides.
- Ships virtually zero client JavaScript for fast global loads and strong Core Web Vitals.
- Keeps full design token ownership (`--dcm-*`) and deterministic static checks aligned with our Phase 0 governance rules.

## 2. Locked Core Technology Stack

| Layer | Technology | Rationale |
| --- | --- | --- |
| Static Site Generator | `astro` (`^7.5.4`, Vite 8 / Rolldown) | Best-in-class static HTML output, Content Collections, MDX, Shiki 4; amended from Astro 5 in Phase 4D (see [ADR-001](../.governance/DECISIONS.md)) |
| Language | `typescript` (`strict`) | Compile-time safety for routes, i18n keys, data snapshots, scripts |
| Content Format | Markdown / MDX + `astro/zod` | Human-readable, git-friendly, schema-validated frontmatter |
| Styling | Pure Layered CSS (`--dcm-*`) | Zero framework lock-in, native Light/Dark tokens, easy automated guard |
| Syntax Highlighting | Shiki (built into Astro) | Dual Light/Dark syntax themes with zero runtime JS |
| Static Search | `pagefind` | Zero-cost static indexing with CJK (`zh-CN`) + English support |
| SEO / Sitemap | `@astrojs/sitemap` | Native build-time sitemap honoring site & base path |
| Unit Tests | `node:test` (Node 22/24 built-in) | Zero extra test framework dependency (matches main repo habit) |
| Linting (G3) | `eslint` (`^10.17.0`), `@eslint/js` (`^10.0.1`), `typescript-eslint` (`^8.79.0`), `eslint-plugin-astro` (`^1.7.0`), `globals` (`^17.15.1`) | ESLint 10 flat config over TS/Astro/JS/MJS with zero warnings allowed; plugin 1.7.0 is the newest Astro plugin line compatible with the project Node engines (`^22.23.4 \|\| >=24.0.0`); ADR-009 |
| Browser E2E & A11y | `@playwright/test` (`^1.66.1`) + `@axe-core/playwright` (`^4.14.1`), Chromium project | Real-browser responsive, flow, keyboard and WCAG 2.1 AA verification; dev-only dependencies locked by ADR-007 (`@axe-core/playwright` requires Node `>=22.12.0`, satisfied by project engines) |
| Link Checking | `scripts/check-external-links.mjs` (Node fetch, concurrency 6, 2 retries) | Verifies external links in built `dist/` and rejects third-party subresources (active Phase 5, G8) |
| Hosting & CI/CD | GitHub Pages + GitHub Actions | Free, integrated with GitHub repo, least-privilege deployment |
| Runtime Requirement | Node `^22.23.4 \|\| >=24.0.0` (CI pinned to Node `24`) | Required by `astro@7.5.4` (main plugin itself supports `^22.19.0 \|\| >=24.0.0`) |

## 3. Dependency Admission Policy

Before adding ANY new npm package to `package.json`:
1. Confirm the requirement cannot be solved cleanly using Node built-ins, browser APIs, or existing dependencies.
2. Check maintenance health, license compatibility (MIT/Apache-2.0/BSD/ISC), bundle impact, and security advisories.
3. Classify the dependency:
   - **Minor dev/tooling dependency** (e.g., linter plugin): justify in PR description.
   - **Core runtime or build dependency** (affects output HTML/JS/CSS or architecture): requires an `Accepted` ADR in [`.governance/DECISIONS.md`](../.governance/DECISIONS.md).
4. Pin versions deterministically via `package-lock.json` and install with `npm ci` in CI.

Phase 5 approved dev-only additions (`2026-12-29`): `@playwright/test@^1.66.1` and `@axe-core/playwright@^4.14.1` were reviewed for Node compatibility, peer dependencies and audit impact (ADR-007). `npm audit` remained at the 5 pre-existing `svgo`-chain advisories; no runtime dependencies were added.

Phase 5.1 approved dev-only additions (`2026-12-29`): `eslint@^10.17.0`, `@eslint/js@^10.0.1`, `typescript-eslint@^8.79.0`, `eslint-plugin-astro@^1.7.0` (pulls `astro-eslint-parser@1.4.0`) and `globals@^17.15.1` (ADR-009). The 2.x/3.x `eslint-plugin-astro` lines require Node `^22.22.3 || ^24.16.0 || >=26.3.0` and would raise the project's supported runtime range, so the 1.7.0 line (peer `eslint >=8.57.0`, Node `>=21.1.0`) was selected and verified with ESLint 10.17.0; `npm audit` remained at the same 5 pre-existing advisories.
