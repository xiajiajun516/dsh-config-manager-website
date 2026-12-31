# Architecture & Governance Decisions (ADR Log)

> **Append-only decision ledger.** Historical decisions MUST NOT be deleted to hide architectural changes. When a decision is replaced, mark its status as `Superseded` and point to the replacing ADR ID.
> Use [`templates/ADR-TEMPLATE.md`](../templates/ADR-TEMPLATE.md) when adding new records.

## ADR Rules

### Required Fields (10)
Every ADR MUST contain:
1. **Decision ID** (`ADR-NNN`)
2. **Title**
3. **Date** (`YYYY-MM-DD`)
4. **Status**
5. **Context**
6. **Alternatives Considered**
7. **Final Decision**
8. **Rationale**
9. **Impact Scope**
10. **Conditions for Re-evaluation**

### Allowed Statuses
- `Proposed` — Under evaluation or awaiting confirmation/audit inputs.
- `Accepted` — Active and binding on all developers and Agents.
- `Deprecated` — No longer recommended for new work; retained for historical context.
- `Superseded` — Replaced by a newer `Accepted` ADR (must cite `Superseded by ADR-NNN`).

---

## ADR-001: Core Website Technology Stack (Astro 7 + Layered CSS Tokens + Pagefind)

- **Decision ID**: `ADR-001`
- **Title**: Adopt Astro 7 (Amended from Astro 5) with TypeScript, Content Collections, Layered CSS Design Tokens, and Pagefind on GitHub Pages
- **Date**: `2026-12-29` *(amended `2026-12-29` in Phase 4D)*
- **Status**: `Accepted`
- **Context**: DSH Config Manager requires a bilingual (`zh-CN` / `en`) official site combining a custom product homepage, structured user documentation, a developer portal, changelog display, search, and community hub — hosted free on GitHub Pages with minimal runtime overhead and long-term maintainability. An isolated upgrade spike (`spike/astro-7-upgrade`, `6e2bbc0`) verified that moving from `astro@5.18.2` to `astro@7.5.4` eliminates 13 direct Astro advisories plus `sharp`, nested `zod@3.25.76`, `zod-to-ts`, and `esbuild` (`9 → 5` total, `critical: 1 → 0`, `high: 5 → 2`, `low: 1 → 0`), removes 83 net audited packages, and speeds builds up by ~45% with zero breaking page changes.
- **Alternatives Considered**:
  1. **Stay on Astro 5.18.2**: Keeps existing lockfile, but leaves 1 critical and 5 high advisories (including AVIF RCE, SSRF, and nested Zod v3) unresolved before Phase 6 deployment.
  2. **Astro + Starlight**: Fast docs setup with built-in i18n/search, but opinionated docs theme restricts custom product landing-page art direction and imposes Starlight CSS variables that must be fought for full brand control.
  3. **VitePress**: Excellent developer docs speed and Vue integration, but optimized around Vue SFCs and docs-first layout rather than a bespoke Product Website + Developer Portal + Hub.
  4. **Docusaurus**: Mature docs ecosystem with versioning/i18n plugins, but heavier React runtime bundle, slower build times, and higher dependency maintenance churn.
- **Final Decision**: Use **Astro 7 (`^7.5.4`, Vite 8 / Rolldown, Shiki 4)** (static SSG), **TypeScript (`strict`)**, **Markdown/MDX Content Collections** with `astro/zod` schemas, **pure layered CSS custom properties (`--dcm-*`)**, **Pagefind** static bilingual search, **Node.js `^22.23.4 || >=24.0.0`** (CI pinned to Node `24`), and **GitHub Actions + GitHub Pages**. Full comparison matrix lives in [`architecture/TECHNOLOGY-DECISIONS.md`](../architecture/TECHNOLOGY-DECISIONS.md) and upgrade verification in [`audit/astro-upgrade-evaluation.md`](../audit/astro-upgrade-evaluation.md).
- **Rationale**: Zero-JS-by-default output delivers top SEO and load speed; Astro 7 removes critical/high toolchain advisories and drops `esbuild` in favor of Rolldown; Content Collections with `astro/zod` give compile-time frontmatter safety without deprecation warnings; custom `--dcm-*` CSS gives total visual control without CSS framework lock-in; Pagefind handles CJK + English offline static search with zero external API keys; GitHub Pages hosts natively for free.
- **Impact Scope**: `package.json`, `package-lock.json`, `astro.config.*`, `tsconfig.json`, `src/content.config.ts`, `src/i18n/ui.ts`, `.github/workflows/`, `architecture/SYSTEM-ARCHITECTURE.md`, `architecture/TECHNOLOGY-DECISIONS.md`, `.governance/PROJECT-CHARTER.md`, `design/DESIGN-SYSTEM.md`.
- **Conditions for Re-evaluation**: If the site requires server-side dynamic rendering, user accounts, or interactive web apps exceeding vanilla TS island ergonomics; if `svgo@4.1.0` transitive advisories remain unresolved prior to Phase 6; or if Pagefind CJK search quality fails usability tests in Phase 5.
- **Revision Note (`2026-12-29`, Phase 4D)**: Upgraded from initial `astro@5.18.2` selection to `astro@7.5.4` via non-fast-forward merge of `spike/astro-7-upgrade` (`6e2bbc0`) after verifying 100% compatibility and migrating `src/content.config.ts` to `import { z } from 'astro/zod'`.
- **Revision Note (`2026-12-30`)**: Static Pagefind search is retired by `ADR-015`; the Astro 7 SSG + Content Collections + GitHub Pages core stack remains unchanged.

---

## ADR-002: Independent Website Repository & Read-Only Main Repository Boundary

- **Decision ID**: `ADR-002`
- **Title**: Maintain the Website in Independent Repository `dsh-config-manager-website` with Main Repo Strictly Read-Only
- **Date**: `2026-12-29`
- **Status**: `Accepted`
- **Context**: The main repository (`xiajiajun516/dsh-config-manager`) is an active DSH plugin & CLI with strict architecture, bundle, and release CI gates. Mixing website assets, dependencies, and deployment workflows into the main repository would slow CI, bloat clones/tarballs, and risk breaking plugin releases.
- **Alternatives Considered**:
  1. **Monorepo `/website` directory inside main repo**: Shares git history directly, but couples website PRs/dependencies/deploys to plugin CI, risks accidental main-repo edits, and complicates permission boundaries.
  2. **GitHub Pages from `/docs` in main repo**: Zero extra repo, but tightly couples internal developer specs with public product marketing and lacks independent build/i18n pipelines.
- **Final Decision**: Create and maintain a dedicated sibling repository `xiajiajun516/dsh-config-manager-website`. During website tasks, `xiajiajun516/dsh-config-manager` is **strictly read-only**.
- **Rationale**: Isolates blast radius, preserves clean plugin CI/packaging, enables independent GitHub Pages deployment and Dependabot policies, and enforces clear ownership boundaries defined in [`.governance/PROJECT-CHARTER.md`](PROJECT-CHARTER.md).
- **Impact Scope**: Repository layout, CI/CD, GitHub Pages base path (`/dsh-config-manager-website/`), upstream data sync contracts in [`architecture/INTEGRATION-CONTRACTS.md`](../architecture/INTEGRATION-CONTRACTS.md).
- **Conditions for Re-evaluation**: Only if the maintainer explicitly decides to unify both repositories into a managed monorepo with separate CI filters and release pipelines.

---

## ADR-003: Bilingual URL Structure, Smart Root Redirect, and Persistent Preference

- **Decision ID**: `ADR-003`
- **Title**: Symmetric `/zh-cn/` and `/en/` URL Trees with Browser Detection at `/` and `localStorage` Override
- **Date**: `2026-12-29`
- **Status**: `Accepted`
- **Context**: The site serves both Simplified Chinese (`zh-CN`) and English (`en`) audiences equally. Search engines need stable, crawlable, independent URLs with bidirectional `hreflang`; users expect automatic initial locale selection and reliable manual override that persists across visits.
- **Alternatives Considered**:
  1. **Unprefixed English + `/zh-cn/` prefix**: Shorter English URLs, but asymmetric routing complicates language-switching logic, `hreflang` generation, and translation parity validation.
  2. **Client-side single-URL dictionary toggle**: Avoids duplicate HTML files, but breaks SEO indexing, deep links, and independent language sharing.
- **Final Decision**: Use symmetric prefixed URLs (`/zh-cn/<route>` and `/en/<route>`). Serve a lightweight root page at `/` with immediate client-side browser language detection (`zh*` → `/zh-cn/`, all others → `/en/`), honoring saved manual preference (`localStorage` key `dcm-lang`, wrapped safely for private/blocked storage) plus a visible `<noscript>` fallback linking to both languages.
- **Rationale**: Symmetric trees guarantee clean 1:1 pairing, deterministic `hreflang`, straightforward Pagefind locale scoping, and zero-backend GitHub Pages compatibility.
- **Impact Scope**: `src/pages/`, `src/i18n/`, `src/content/`, SEO canonical/`hreflang` tags, translation checker scripts, E2E language tests.
- **Conditions for Re-evaluation**: If a third language is added (requiring locale registry expansion) or if hosting moves to a CDN/edge server supporting HTTP `Accept-Language` server redirects.

---

## ADR-004: Locked `--dcm-*` Design Tokens & Zero-FOUC Theme Architecture

- **Decision ID**: `ADR-004`
- **Title**: Lock Website Visual Tokens (`--dcm-*`) with System-Default Light/Dark Switching and Automated Guard
- **Date**: `2026-12-29`
- **Status**: `Superseded` — Superseded by ADR-014
- **Context**: DSH Config Manager's plugin UI consumes host `--dsw-*` tokens inside an `800×800` modal, which do not exist on a standalone website. Without an explicit standalone token contract, visual drift, hardcoded colors, inconsistent contrast, and theme flicker quickly appear across pages.
- **Alternatives Considered**:
  1. **Tailwind CSS utility classes**: Fast prototyping, but requires strict config discipline and introduces an extra styling framework layer and build plugin.
  2. **Ad-hoc per-component CSS values**: Lowest initial setup, but guarantees palette/spacing/typography drift across contributors and AI Agents.
- **Final Decision**: Define a single locked CSS custom property token system (`--dcm-*`) in `src/styles/tokens.css`, mirroring [`design/DESIGN-SYSTEM.md`](../design/DESIGN-SYSTEM.md), with brand accents derived from `icon.svg` tuned for WCAG AA contrast. Default theme follows OS `prefers-color-scheme`, supports manual `light | dark | system` switching stored under `localStorage` key `dcm-theme`, applied via an inline `<head>` script before first paint. Enforce zero raw hex/rgb literals outside `tokens.css` via automated CSS token guard.
- **Rationale**: Complete visual consistency, zero runtime framework overhead, zero FOUC, guaranteed Light/Dark parity, and straightforward automated enforcement.
- **Impact Scope**: `design/DESIGN-SYSTEM.md`, `src/styles/`, all Astro layouts and UI components, automated CSS guard, E2E theme tests.
- **Conditions for Re-evaluation**: If multi-brand theming or interactive visual theme customization becomes a charter goal, or if team preferences formally justify introducing Tailwind v4 consuming `--dcm-*` tokens.

---

## ADR-005: Build-Time & Scheduled GitHub Metadata and Releases Sync Strategy

- **Decision ID**: `ADR-005`
- **Title**: Sync GitHub Stats and Releases at Build Time & Schedule into Validated JSON Snapshots (No npm Downloads)
- **Date**: `2026-12-29`
- **Status**: `Accepted`
- **Context**: The website displays real repository stats (Stars, Forks, Latest Version, Latest Release, Release Date) and a Release Changelog sourced from `xiajiajun516/dsh-config-manager`. Calling GitHub REST API directly from every visitor's browser hits unauthenticated rate limits (60 req/hr/IP) and creates flaky client UI. User confirmed on `2026-12-29` that npm download counts MUST NOT be displayed in Phase 1–6.
- **Alternatives Considered**:
  1. **Pure browser-side live fetch**: Always fresh per visitor, but easily rate-limited, fails behind restrictive networks, and hurts static reliability.
  2. **Build-time + scheduled fetch into JSON snapshots (Selected)**: Zero runtime client API calls, resilient when GitHub API is unreachable, deterministic HTML output for SEO and tests.
  3. **Include npm download statistics**: Deferred by user decision to avoid introducing another external metric dependency in Phase 1–6.
- **Final Decision**: Run a daily scheduled GitHub Action (`0 2 * * *` UTC) plus manual `workflow_dispatch` (`.github/workflows/sync-releases.yml`) executing `scripts/sync-github-data.mjs`. Fetch **only** `GET /repos/xiajiajun516/dsh-config-manager` and `GET /repos/xiajiajun516/dsh-config-manager/releases?per_page=30` using least-privilege `GITHUB_TOKEN`, writing validated snapshots to `src/data/github.json` and `src/data/releases.json`. Explicitly exclude npm download counts in Phase 1–6. On rate-limit or network errors, preserve the last valid snapshot (retaining original `fetchedAt`) or emit `status: "unavailable"`. Sanitize rendered release note Markdown before HTML injection. Full specification lives in [`architecture/DATA-SYNC-ARCHITECTURE.md`](../architecture/DATA-SYNC-ARCHITECTURE.md).
- **Rationale**: Protects visitors from API failures/rate limits, preserves static SEO output, keeps credentials strictly in CI, avoids unapproved npm metric scope, and upholds zero fabrication.
- **Impact Scope**: `scripts/sync-github-data.mjs`, `src/data/`, Changelog & Home stats components, `.github/workflows/sync-releases.yml`, [`architecture/DATA-SYNC-ARCHITECTURE.md`](../architecture/DATA-SYNC-ARCHITECTURE.md), [`architecture/INTEGRATION-CONTRACTS.md`](../architecture/INTEGRATION-CONTRACTS.md).
- **Conditions for Re-evaluation**: If the maintainer authorizes adding verified npm download statistics in a future phase, or if GitHub Releases exceed 30 entries requiring paginated archival.

---

## ADR-006: Executable Governance Guard Suite & Pre-Phase-4 Stress-Test Gate

- **Decision ID**: `ADR-006`
- **Title**: Enforce Core Governance Rules via 8 Standalone Guard Scripts and Adversarial Stress Testing Before Phase 4
- **Date**: `2026-12-29`
- **Status**: `Accepted`
- **Context**: Existence checks (`check-governance.mjs`) confirm specifications exist and link cleanly, but cannot prove that governance rules actually catch violations (raw hex colors, missing translations, skipped headings, unregistered components, deleted ADRs, main-repo writes, fabricated claims, or bypassed CI checks). User requested a Governance Stress Test before entering Phase 4 formal website development.
- **Alternatives Considered**:
  1. **Prose-only checklists until Phase 5**: Faster to start coding, but allows silent drift during heavy Phase 4 page authoring.
  2. **Monolithic single lint script**: Hard to test individual rules cleanly against adversarial fixtures.
  3. **Modular zero-dependency guard scripts + adversarial stress-test harness (Selected)**: Each domain rule has its own standalone CLI script under `scripts/guards/`, directly usable both by `scripts/run-stress-test.mjs` (isolated temp fixtures) and by CI in Phase 4–5.
- **Final Decision**: Implement 8 zero-dependency Node ESM guard scripts under `scripts/guards/` (`check-design-tokens.mjs`, `check-bilingual-parity.mjs`, `check-content-standards.mjs`, `check-component-reuse.mjs`, `check-adr-constraints.mjs`, `check-main-repo-boundary.mjs`, `check-feature-truthfulness.mjs`, `check-ci-gates.mjs`), plus an adversarial stress-test runner `scripts/run-stress-test.mjs` executing positive and negative fixtures across all 8 domains before Phase 4 begins. Non-automatable judgment rules remain explicitly documented for manual review in [`quality/GOVERNANCE-STRESS-TEST.md`](../quality/GOVERNANCE-STRESS-TEST.md).
- **Rationale**: Proves every deterministic governance rule fails loudly on realistic violations before a single production page is written, minimizing rework and drift during Phase 4–6.
- **Impact Scope**: `scripts/guards/`, `scripts/run-stress-test.mjs`, `quality/GOVERNANCE-STRESS-TEST.md`, `audit/governance-stress-test-report.md`, `quality/QUALITY-STANDARDS.md`, `.governance/DRIFT-PREVENTION.md`, `architecture/DIRECTORY-STRUCTURE.md`, `AGENTS.md`.
- **Conditions for Re-evaluation**: If a guard script causes false positives on valid Astro/MDX patterns during Phase 4, refine the parser deterministically (never weaken or disable the rule silently).

---

## ADR-007: Phase 5 Browser, Accessibility & External Link Test Infrastructure

- **Decision ID**: `ADR-007`
- **Title**: Add Playwright + axe-core browser test infrastructure and external-link checks as Phase 5 quality gates
- **Date**: `2026-12-29`
- **Status**: `Accepted`
- **Context**: Phase 5 (authorized by the maintainer on `2026-12-29`) requires real-browser E2E, multi-viewport responsive, keyboard and WCAG 2.1 AA verification, external link checking, performance/SEO checks and a security audit. The existing governance guards and 25 Node unit tests cannot prove browser behavior, focus management, viewport overflow or real external reachability. The maintainer explicitly approved adding Playwright and axe-core after a version, compatibility and security review: `@playwright/test@1.66.1` (Node `>=20`) and `@axe-core/playwright@4.14.1` (Node `>=22.12.0`, peer `playwright-core >=1.0.0`) are compatible with the project engines `^22.23.4 || >=24.0.0`, and the Phase 5 `npm audit` count remained unchanged at 5 pre-existing `svgo`-chain advisories. The takeover audit also identified that GitHub Actions were referenced by mutable tags and that `pages: write` / `id-token: write` were declared at workflow level rather than only on the deploy job.
- **Alternatives Considered**:
  1. **Playwright + axe-core (Selected)**: Cross-engine runner with built-in trace/screenshots, webServer, HTML/JSON reporters, and first-party axe integration; cost is dev-only dependencies and a Chromium download (~450 MB in CI).
  2. **Cypress + axe**: Mature alternative, but a larger runner footprint and different isolation model with no benefit for a static Astro site.
  3. **Manual browser checks only**: No repeatable gate and no regression protection; conflicts with Principle P7 (automation-first enforcement).
- **Final Decision**: Add `@playwright/test` (`^1.66.1`) and `@axe-core/playwright` (`^4.14.1`) as `devDependencies`; run a Chromium-only project against the built `dist/` served under the real `/dsh-config-manager-website/` base path by `tests/e2e/serve-dist.mjs`; enforce axe-core WCAG 2.1 AA tags with zero critical/serious violations, plus structure/keyboard checks; add `npm run test:e2e` and `npm run check:links`; run both in CI and Pages verification; pin every GitHub Action to a full 40-character commit SHA; move `pages: write` / `id-token: write` to the `deploy` job only; enforce SHA pinning and job-scoped deploy permissions in `check-ci-gates.mjs` with stress cases ST-37/ST-38.
- **Rationale**: Real-browser checks close the automation gaps in G8/G9 without adding runtime dependencies, client-side third-party scripts or changing the static output. Dev-only tooling keeps the shipped artifact unchanged; job-scoped permissions and immutable action pins reduce supply-chain exposure while preserving least-privilege CI. Chromium-only coverage keeps CI time and cache footprint reasonable while covering the primary rendering engine for this static site.
- **Impact Scope**: `package.json`, `package-lock.json`, `playwright.config.ts`, `tests/e2e/`, `tests/unit/github.test.ts`, `scripts/check-dist-smoke.mjs`, `scripts/check-external-links.mjs`, `scripts/guards/check-ci-gates.mjs`, `scripts/run-stress-test.mjs`, `.github/workflows/{ci,deploy-pages,sync-releases}.yml`, `quality/QUALITY-STANDARDS.md`, `quality/TESTING-STRATEGY.md`, `quality/SECURITY-POLICY.md`, `architecture/SYSTEM-ARCHITECTURE.md`, `audit/phase-5-audit.md`, `audit/dependency-security-audit.md`.
- **Conditions for Re-evaluation**: CI runtime or Chromium cache cost becomes prohibitive; Firefox/WebKit becomes a required support target; Playwright/axe-core raises the Node floor above the project `engines.node` or introduces unresolved audit findings; hosting moves away from GitHub Pages/base-path semantics; or `svgo` upstream publishes the compatible `css-select@^7` / `css-what@^8.1` release, at which point the separate unmerged `spike/svgo-overrides-test` branch is re-evaluated before Phase 6.

---

## ADR-008: Changelog Index + Per-Release Static Detail Pages

- **Decision ID**: `ADR-008`
- **Title**: Split the Changelog into a compact release index and per-release static detail pages
- **Date**: `2026-12-29`
- **Status**: `Superseded` — Superseded by ADR-015
- **Context**: Phase 5.1 authorized Changelog performance optimization without deleting history: the synced snapshot holds 30 releases with 232,298 characters of full Markdown body, which previously rendered into two monolithic pages of ~419 KB HTML each (`en`/`zh-cn`). That was the heaviest page by far, hurt readability and made every visit download every release. The maintainer explicitly ruled out collapsing bodies or client-side lazy-loading as the primary fix and preferred Astro static generation while keeping full bodies, the old `/changelog/` URL, sitemap/canonical/hreflang, Pagefind coverage and safe Markdown rendering.
- **Alternatives Considered**:
  1. **Keep the single full page**: Simplest, zero new routes, but ~419 KB HTML per visit, poor scannability and growing linearly with every release. Rejected.
  2. **Collapse old release bodies or lazy-load them client-side**: Hides the HTML size and adds client JavaScript/state; explicitly discouraged by the maintainer. Rejected.
  3. **Static index + per-release static detail pages (Selected)**: `/[lang]/changelog/` lists all releases (tag, date, summary, key updates, links); `/[lang]/changelog/[tag]/` renders one full release body in each locale. Full history preserved, old index URL preserved, no new runtime dependencies or client JS.
- **Final Decision**: Move the index to `src/pages/[lang]/changelog/index.astro` and add `src/pages/[lang]/changelog/[tag].astro`; generate 30 release detail pages per locale (60 total) statically from `src/data/releases.json` with routes `/<lang>/changelog/<tag>/` (tag used verbatim in the URL). `ReleaseCard` gains `mode="summary" | "full"`, `detailHref` and `asPage` props; summary mode shows locale-selected leading-blockquote summary, first four bullet items (fallback: section headings) and both the internal detail link and the external GitHub Release link; detail mode renders the complete sanitized body with `renderSafeReleaseMarkdown(body, 2)` (heading level 2, below the page H1), breadcrumb + back link + newer/older release navigation. `summarizeRelease()` in `src/lib/github.ts` produces plain-text digests; `releaseDetailPath()` in `src/i18n/routing.ts` builds localized URLs. All detail pages inherit `BaseLayout` SEO canonical/hreflang/OG/Twitter, are included automatically in the sitemap, and are indexed by Pagefind via `data-pagefind-body` + `data-pagefind-filter`.
- **Rationale**: Per-request HTML for the Changelog index drops by ~75% (419 KB → ~103–105 KB) and the largest release page drops from 419 KB to ~123 KB, while every release keeps its full body and gains a shareable, indexable, bilingual URL. The route change is additive (the old `/changelog/` URL still exists), avoids client-side code, reuses the existing sanitizer/ReleaseCard, and keeps the data flow aligned with the releases snapshot and ADR-005/ADR-007.
- **Impact Scope**: `src/pages/[lang]/changelog/index.astro`, `src/pages/[lang]/changelog/[tag].astro`, `src/components/ui/ReleaseCard.astro`, `src/lib/github.ts`, `src/i18n/{routing,ui}.ts`, `tests/unit/{github,routing}.test.ts`, `tests/e2e/{site,search,responsive,a11y,performance}.spec.ts`, `scripts/check-dist-smoke.mjs`, `design/INFORMATION-ARCHITECTURE.md`, `design/COMPONENT-CONTRACTS.md`, `docs/{CONTENT-STRUCTURE,BILINGUAL-CONTENT-MAP}.md`, `architecture/{SITE-SITEMAP,SYSTEM-ARCHITECTURE,DIRECTORY-STRUCTURE,DATA-SYNC-ARCHITECTURE}.md`, `audit/phase-5.1-audit.md`.
- **Conditions for Re-evaluation**: Release count grows large enough that the index itself needs pagination/search (e.g., >100 releases); upstream release bodies start using Markdown constructs beyond the current sanitizer/renderer (tables, ordered lists, images) and must be rendered with richer support; tag names need URL normalization/redirects; or the site adds a JS framework that changes the static-generation assumption.

---

## ADR-009: G3 Lint Gate — ESLint 10 + typescript-eslint + eslint-plugin-astro

- **Decision ID**: `ADR-009`
- **Title**: Implement the G3 lint gate with ESLint 10, typescript-eslint and eslint-plugin-astro
- **Date**: `2026-12-29`
- **Status**: `Accepted`
- **Context**: `quality/QUALITY-STANDARDS.md` defines G3 (Lint / Format Check: TS/Astro/Markdown formatting and common errors) but Phase 5 recorded it as unimplemented. Phase 5.1 explicitly authorized implementing G3 as a blocking CI gate and required evaluating ESLint compatibility with Astro 7.5.4, TypeScript 5.9.3 and the project Node engines `^22.23.4 || >=24.0.0` (local Node `24.13.0`, CI Node 24). Registry review on `2026-12-29`: `eslint@10.17.0` and `@eslint/js@10.0.1` require Node `^20.19 || ^22.13 || >=24` (compatible); `typescript-eslint@8.79.0` supports ESLint `^8.57 || ^9 || ^10` and TypeScript `>=4.8.4 <6.1` (compatible); `eslint-plugin-astro@3.2.3` (latest) and its 2.x line require Node `^22.22.3 || ^24.16.0 || >=26.3.0` — **outside** the project's supported `>=24.0.0` range and local `24.13.0` (also `astro-eslint-parser@2+/3.x` requires the same newer Node floor). The newest plugin line compatible with project Node engines is `eslint-plugin-astro@1.7.0` (`node ^18.18.0 || ^20.9.0 || >=21.1.0`, peer `eslint >=8.57.0`, depends on `astro-eslint-parser ^1.3.0` → installed `1.4.0`); it was verified against ESLint 10.17.0. `npm audit` remained at the 5 pre-existing `svgo`-chain advisories after installing the lint toolchain.
- **Alternatives Considered**:
  1. **ESLint 10.17.0 + typescript-eslint 8.79.0 + eslint-plugin-astro 1.7.0 + globals 17.15.1 (Selected)**: Supported ESLint 10 on the project Node range; Astro/TypeScript parsing incl. frontmatter/scripts; minimal additional dependency surface; zero runtime dependencies.
  2. **ESLint 9.39.5 (maintenance) + plugin 1.7.0**: Compatible, but ESLint 9 is no longer the supported major (npm emits a deprecation warning); rejected as the long-term gate.
  3. **eslint-plugin-astro 3.x + ESLint 10**: Newest plugin line, but its Node engines would raise the project's runtime floor to `^22.22.3 || ^24.16.0` and break supported Node `>=24.0.0` users (and the local `24.13.0` toolchain); rejected without a separate Node-floor ADR.
  4. **Manual-only lint/format review**: Not a blocking gate and not repeatable; conflicts with Principle P7 and the G3 requirement.
- **Final Decision**: Add devDependencies `eslint@^10.17.0`, `@eslint/js@^10.0.1`, `typescript-eslint@^8.79.0`, `eslint-plugin-astro@^1.7.0`, `globals@^17.15.1`. Use `eslint.config.js` (flat config) with `@eslint/js` recommended, `typescript-eslint` recommended (non-type-aware; type safety stays with `astro check && tsc --noEmit`), `eslint-plugin-astro` flat recommended, documented globals for Node/browser files, and ignores only for generated/dependency output (`node_modules`, `dist`, `.astro`, `playwright-report`, `test-results`, `public/pagefind`). Scope: `src/**/*.{ts,astro}`, `scripts/**/*.mjs`, `tests/**/*.ts`, `tests/e2e/**/*.mjs`, `playwright.config.ts`, `eslint.config.js`, `astro.config.mjs`. Rule tuning is limited to documented, narrow options: `unused-vars` ignores `_`-prefixed bindings and rest siblings; empty catches carry explanatory comments instead of a blanket rule override. `npm run lint` is `eslint . --max-warnings=0`; it runs in `ci.yml` and the `deploy-pages.yml` verification job, is part of `npm run check:all`, and `check-ci-gates.mjs` now requires the lint gate in CI with stress case ST-39. Existing Markdown structural rules remain enforced by `check-content-standards`, `check-bilingual-parity` and `check-governance`; G3's description in `QUALITY-STANDARDS.md` is updated to state this code-lint + Markdown-structure split rather than implying a separate Markdown formatter.
- **Rationale**: This gives a real blocking lint gate for all executable project code (Astro components, TypeScript modules, Node scripts, tests, config) on a supported ESLint major, without raising the Node floor, without adding runtime dependencies, without mass reformatting and without disabling broad rule categories. Only 26 pre-existing lint errors were found and all were fixed at the source (11 `no-var`, 5 empty catches with explicit privacy-mode comments, 8 Node global scope issues via correct config scope, 1 intentional rest-sibling destructure, 1 control-character sentinel in a regex replaced by a private-use sentinel).
- **Impact Scope**: `package.json`, `package-lock.json`, `eslint.config.js`, `.github/workflows/{ci,deploy-pages,sync-releases}.yml`, `scripts/guards/check-ci-gates.mjs`, `scripts/run-stress-test.mjs`, `src/**/*.astro` inline scripts (var→let/const, catch comments), `src/lib/github.ts` (sentinel), `src/components/ui/{LocaleSwitcher,ThemeToggle}.astro`, `scripts/sync-github-data.mjs` (no code change; rest-sibling rule option), `quality/{QUALITY-STANDARDS,TESTING-STRATEGY,GOVERNANCE-STRESS-TEST}.md`, `architecture/TECHNOLOGY-DECISIONS.md`, `AGENTS.md`, `README.md`, `audit/dependency-security-audit.md`, `audit/phase-5.1-audit.md`.
- **Conditions for Re-evaluation**: `eslint-plugin-astro` 2.x/3.x (or the parser) becomes compatible with the project's minimum Node range, at which point upgrade to the newer plugin line; adopting type-aware linting (`recommendedTypeChecked`) if CI time permits; raising the project Node floor to `>=24.16.0` would unlock plugin 3.x; adding a dedicated Markdown formatter/linter would require a separate CHANGE-POLICY decision and dependency review.

---

## ADR-010: Localized Release Digests Separated from Upstream Release Bodies

- **Decision ID**: `ADR-010`
- **Title**: Maintain site-localized Release summaries and highlights in a separate data file with bilingual consistency checks
- **Date**: `2026-12-29`
- **Status**: `Accepted`
- **Context**: After Phase 5.1, the Changelog index derived its summary and highlights automatically from the bilingual upstream Release bodies (`summarizeRelease()`). That produced English index "Key updates" that were often Chinese-first bullets because upstream Release notes pair Chinese bullets with English paragraphs. Phase 5.2 authorized completing English index content for all 30 Releases while: never modifying the original GitHub Release body; never publishing unreviewed machine translation; keeping both locales factually consistent; and separating localized summaries from raw Release data with clear provenance/maintenance. Automated character checks alone cannot prove translation quality, so manual review must accompany them.
- **Alternatives Considered**:
  1. **Keep automatic derivation (Selected-against)**: Zero editorial data, but English index text contains untranslated Chinese bullets; impossible to guarantee natural technical English.
  2. **Translate programmatically at build time**: Would publish unreviewed machine translation, violate source fidelity and add a runtime/build dependency; rejected.
  3. **Editorial localized digest file with tests (Selected)**: `src/data/release-summaries.json` separate from `releases.json`; curated zh-cn/en summary + highlights for every tag; raw bodies untouched; automated coverage/CJK/parity checks plus recorded manual review.
  4. **Edit `releases.json` bodies directly**: Would modify the upstream snapshot and break provenance; rejected.
- **Final Decision**: Add `src/data/release-summaries.json` (schemaVersion 1, source/maintenance/reviewedAt/reviewNote metadata) holding `summary` and 1–4 `highlights` for both `zh-cn` and `en` per release tag, ordered to match `releases.json`. `getReleaseDigest()` in `src/lib/github.ts` reads curated entries and falls back to `summarizeRelease()` only when an entry is absent. The Changelog index (`ReleaseCard` summary mode) and detail-page meta descriptions use the curated locale digest; detail pages continue to render the complete sanitized upstream body from `releases.json`. Add unit tests (exact tag list/order coverage, locale completeness, length bounds, equal highlight counts, English fields free of CJK ideographs/CJK punctuation, Chinese digests contain Chinese, curated value returned) and E2E tests (no Chinese in rendered English index digests; identical tag/date/external-link sequences across locales; localized detail titles/descriptions). Document provenance, review checklist and maintenance in `docs/RELEASE-SUMMARIES.md`; tests in the scheduled sync workflow block snapshot commits when a new release has no reviewed digests.
- **Rationale**: Preserves the immutability and provenance of the upstream Release snapshot while giving English readers natural, accurate technical summaries and highlights. The separate file makes editorial responsibility explicit, keeps localization independent of data fetching, and lets deterministic checks catch stale/missing/untranslated residue; recorded manual review addresses semantic quality. No runtime or build dependency is added; the existing fallback remains available for development.
- **Impact Scope**: `src/data/release-summaries.json`, `src/lib/github.ts`, `src/components/ui/ReleaseCard.astro`, `src/pages/[lang]/changelog/[tag].astro`, `tests/unit/github.test.ts`, `tests/e2e/site.spec.ts`, `docs/RELEASE-SUMMARIES.md`, `architecture/DATA-SYNC-ARCHITECTURE.md`, `design/INFORMATION-ARCHITECTURE.md`, `docs/BILINGUAL-CONTENT-MAP.md`, `quality/TESTING-STRATEGY.md`, `AGENTS.md`, `README.md`, `audit/phase-5.2-audit.md`.
- **Conditions for Re-evaluation**: The number of releases or weekly cadence makes manual digest maintenance a bottleneck (consider a review workflow/template, not auto-translation); upstream starts providing reliable official localized release summaries; the site adds another locale (explicit CHANGE-POLICY decision); or a release body is edited upstream under the same tag and provenance needs a body-hash linkage.

---

## ADR-011: PR-Protected `main` with Automated Release-Sync Deploy Dispatch

- **Decision ID**: `ADR-011`
- **Title**: Protect `main` with pull requests and CI, let the GitHub Actions app push data-only sync commits, and dispatch Pages deployment after those commits
- **Date**: `2026-12-29`
- **Status**: `Superseded` — Superseded by ADR-013 (GitHub rejects the GitHub Actions app as a bypass actor on a user-owned repository, and required checks block the sync bot's push; the final policy is package C′)
- **Context**: Phase 6 preparation (decision D2, approved by the maintainer on 2026-12-29 as package B) found that `sync-releases.yml` commits snapshot updates with `git push` using `GITHUB_TOKEN`. GitHub does not create workflow runs for events triggered by `GITHUB_TOKEN` (except `workflow_dispatch` and `repository_dispatch`), so the earlier assumption that a sync push triggers CI + Pages was false. At the same time, protecting `main` with a pull-request requirement would reject the sync push. The maintainer chose to keep human changes reviewable, preserve unattended data sync, and make deployment explicit. `spike/svgo-overrides-test` remains unmerged and no dependency change is part of this decision.
- **Alternatives Considered**:
  1. **PR-only for every change, including sync (no bypass)**: Strictest, but every changed snapshot (including star/fork count updates) would open a PR, and a PR created with `GITHUB_TOKEN` needs an explicit workflow-run approval before CI executes, adding recurring manual friction.
  2. **Human PR + GitHub Actions bypass + explicit deploy dispatch (Selected)**: the ruleset requires a PR and the CI check for human changes; the GitHub Actions app may still push data-only sync commits after the sync job's own tests; the sync workflow dispatches `deploy-pages.yml` via `workflow_dispatch` only when a commit happened.
  3. **Lightweight solo protection only (no PR rule)**: least friction, but direct pushes could land broken commits on `main`; rejected as the default.
  4. **Manual deployment after every sync**: no new workflow code, but metadata updates would stay undeployed until a maintainer intervened; rejected in favour of the explicit dispatch.
- **Final Decision**: At repository creation, configure a branch ruleset on `main` that requires a pull request and the `ci.yml` `verify` job's check run for human changes, blocks deletions and force-pushes, and lists the **GitHub Actions** app (`Integration`, app id `15368`) as a bypass actor for the data sync only. Repository admins/maintainers are not added to the bypass list; they change `main` through PRs. The CI check is the only required PR check — the deploy job's `verify-and-build` does not run on pull requests. Keep `sync-releases.yml`'s data-only push but add `actions: write` and, only when `git diff` shows a snapshot change, dispatch `deploy-pages.yml` on `main` via `gh workflow run` (a `workflow_dispatch` event is exempt from the token no-trigger rule). The deploy workflow's full verification remains the publication gate. Set `persist-credentials: false` on verification checkouts in `ci.yml` and `deploy-pages.yml` (the sync job keeps credentials to push). Extend `check-ci-gates.mjs` and the stress suite (ST-40/ST-41/ST-42) to reject a git-pushing workflow that neither opens a PR nor dispatches deploy, to require `actions: write` for that dispatch, and to require non-persisted credentials on verification checkouts. Configure the repository settings described in the Phase 6 execution report (Actions read-only default, Pages source = GitHub Actions, Dependabot alerts/security updates, secret scanning/push protection, `github-pages` environment restricted to `main`).
- **Rationale**: Human-authored code and content keep a review gate; the only bypass is an app-scoped, SHA-pinned workflow that may commit exactly `src/data/github.json` and `src/data/releases.json` after tests. The explicit dispatch closes the gap discovered in Phase 6 preparation without a long-lived PAT or broader token. The required-check choice matches where the CI job actually runs, avoiding permanently blocked pull requests; the deploy job still re-verifies every commit it publishes.
- **Impact Scope**: `.github/workflows/sync-releases.yml`, `.github/workflows/deploy-pages.yml`, `.github/workflows/ci.yml`, `scripts/guards/check-ci-gates.mjs`, `scripts/run-stress-test.mjs`, `quality/RELEASE-POLICY.md`, `quality/SECURITY-POLICY.md`, `quality/QUALITY-STANDARDS.md`, `quality/GOVERNANCE-STRESS-TEST.md`, `architecture/DATA-SYNC-ARCHITECTURE.md`, `README.md`, repository ruleset/environment settings (outside the repository), `audit/phase-6-deployment-decisions.md`, `audit/phase-6-audit.md`.
- **Conditions for Re-evaluation**: GitHub changes the `GITHUB_TOKEN` trigger exception; the sync workflow needs to write more than the two snapshot files or needs to run without the GitHub Actions bypass; maintainers decide to require human review for snapshot updates too (switch to the PR-only package); a second maintainer/team workflow makes the no-bypass option practical; or the dispatch permission or app identity changes.

---

## ADR-012: Deploy with a Documented SVGO Advisory Chain Residual Risk

- **Decision ID**: `ADR-012`
- **Title**: Accept the build-time-only SVGO advisory chain as a documented residual risk for Phase 6 deployment, with controls and a review date
- **Date**: `2026-12-29`
- **Status**: `Accepted`
- **Context**: On 2026-12-29 `npm audit` on `main` reports 0 critical / 2 high / 3 moderate (5 total), all in the build-toolchain chain `astro@7.5.4 → svgo@4.1.0 → css-select@6.0.0 / css-what@7.0.0 / domutils@3.2.2`. Upstream has no fixed release: `svgo@4.1.0` is still latest and still declares the vulnerable ranges; `astro@7.5.5` (latest) still depends on `svgo@^4.1.0`; `svg/svgo#2357` is open and unmerged, `#2349` is open. The current build does not enable `experimental.svgOptimizer`; site SVGs are repository-owned static files under `public/`, no untrusted SVG/CSS is parsed, and none of the packages ships to visitors. Phase 5.2 offered a documented exception, a temporary cross-major override, or blocking deployment; the maintainer chose the documented exception (D3=A) on 2026-12-29. The `spike/svgo-overrides-test` branch remains unmerged.
- **Alternatives Considered**:
  1. **Documented residual-risk exception with controls (Selected)**: deploy now, keep the optimizer disabled, and record approval and re-audit triggers.
  2. **Temporary cross-major overrides (`spike/svgo-overrides-test`)**: reaches `npm audit` 0 in testing but crosses upstream semver ranges and adds maintenance/removal burden; not selected.
  3. **Block deployment until upstream ships a fixed chain**: cleanest dependency posture but indefinitely delays Phase 6; rejected by the maintainer.
- **Final Decision**: Approve the Phase 6 public deployment while the five advisories remain, as a recorded exception to the prompt-fix expectation in `quality/SECURITY-POLICY.md`. Controls: (1) do not enable `experimental.svgOptimizer` or any other SVGO path while unresolved; (2) keep SVG/CSS inputs repository-owned and never feed untrusted content to the optimizer; (3) enable Dependabot alerts and automated security updates, and secret scanning/push protection, at repository creation; (4) re-run `npm audit` before any dependency change and when a relevant upstream release lands, and update Astro/svgo as soon as a fixed chain is available; (5) review this exception no later than `2027-01-31` if upstream has not changed; (6) do not merge `spike/svgo-overrides-test` without a new explicit decision and ADR. The deploy workflow does not add `npm audit` as a gate (doing so would block deployment on the pre-existing chain); the exception and re-audit are recorded in `audit/dependency-security-audit.md` and the Phase 6 report.
- **Rationale**: The advisories are real but confined to a build-time toolchain path that the current configuration never invokes, with no visitor-facing code and no attacker-controlled input. Blocking a static-site launch on an upstream backlog while the only local fix crosses major version ranges is a worse risk trade-off; a documented, time-boxed exception with monitoring and explicit re-audit triggers keeps the issue visible instead of hiding it.
- **Impact Scope**: `quality/SECURITY-POLICY.md`, `audit/dependency-security-audit.md`, `audit/phase-6-deployment-decisions.md`, `audit/phase-6-audit.md`, `package.json`/`package-lock.json` (unchanged), `.github/dependabot.yml`, repository security settings, deployment go/no-go record.
- **Conditions for Re-evaluation**: `svgo` publishes a release (or `astro` pulls a chain) that resolves the `css-select`/`css-what`/`domutils` advisories → upgrade, re-audit and remove the exception; SVGO's optimizer is enabled or any SVG/CSS input becomes untrusted → suspend the exception and re-assess before release; a new advisory increases severity or adds runtime reachability; or the review date passes.
- **Revision Note (`2026-12-30`)**: GitHub Dependabot lists 9 open alerts (2 high, 7 medium) for `domutils`/`css-what` in this same chain, versus 5 entries from `npm audit`; the exception applies to the whole chain and no dependency was changed.

---

## ADR-013: Lightweight `main` Protection with Unattended Release Sync (User-Owned Repository Fallback)

- **Decision ID**: `ADR-013`
- **Title**: Protect `main` against deletion and force-push, keep automated sync direct pushes, and rely on the deployment gates instead of a mandatory PR check
- **Date**: `2026-12-30`
- **Status**: `Accepted`
- **Context**: Phase 6 first attempted package D2=B from ADR-011: a `main` ruleset requiring PR + CI, with the GitHub Actions app as the bypass actor for the data-only sync. GitHub rejected that bypass actor on this user-owned repository with HTTP 422 ("Actor GitHub Actions integration must be part of the ruleset source or owner organization"). Package C was then selected by the maintainer (`2026-12-29`). Requiring the CI check on pushes was tested and blocked both direct human pushes via the ruleset API (`GH013 ... Required status check ... is expected`) and the sync job's `GITHUB_TOKEN` push under classic branch protection (run `52631298977`, `GH006 Protected branch update failed ... protected branch hook declined`). The maintainer then selected package C′ (`2026-12-30`): unattended sync and direct maintainer pushes are retained, and the required CI check is not enforced on `main`.
- **Alternatives Considered**:
  1. **Package A — PR-only for every change**: require PR + CI; the sync workflow opens a PR. Strictest, but every snapshot change (including at least the 3-day `fetchedAt` refresh) needs manual workflow approval and merge; rejected in favour of unattended sync.
  2. **Package C′ — lightweight protection with direct pushes (Selected)**: the ruleset blocks deletion and force-push only; no PR requirement, no required status checks and no bypass actors. The sync job commits after its own tests and dispatches deployment; pull requests still run CI and remain recommended for human changes; the deploy job re-runs all gates before publishing.
  3. **Use an admin PAT or a GitHub App token for sync so a required check/PR rule can be bypassed**: would add a long-lived credential with write access to `main`, a larger security surface; rejected.
  4. **Move the repository to an organization**: may allow the GitHub Actions integration as a bypass actor, but changes ownership/Pages URLs and was not approved.
- **Final Decision**: Apply a branch ruleset named `Protect main` (repository ruleset id `30841402` as of `2026-12-30`) to `refs/heads/main` with exactly two rules: `deletion` and `non_fast_forward`. No pull-request rule, no required-status-checks rule and no bypass actors. Keep the `sync-releases.yml` data-only direct push (`contents: write`) and the explicit `workflow_dispatch` of `deploy-pages.yml` after a snapshot commit (`actions: write`, only when changed), because a push made with `GITHUB_TOKEN` does not create push-based workflow runs. Keep `persist-credentials: false` on verification checkouts. Pull requests still trigger CI; the maintainer should use PRs for human code/content changes, but GitHub cannot enforce that on a user-owned repository without blocking the sync bot. The deploy workflow's full verification (governance, guards, stress, lint, typecheck, unit, build, smoke, external links, Playwright/axe) remains the publication gate; a failing deploy does not publish. Repository settings stay as configured (Actions default read-only, Pages source GitHub Actions, Dependabot alerts/security updates, secret scanning/push protection, `github-pages` environment restricted to `main`).
- **Rationale**: On a user-owned repository, GitHub's mechanics make "unattended bot push" and "mandatory CI for every change to `main`" mutually exclusive without adding a privileged long-lived token. The maintainer prioritized unattended sync and accepted that direct pushes are not PR-gated; the always-on deploy verification prevents a broken commit from reaching the live site, and the ruleset still prevents deletion and force-push history damage. This limitation and the failed alternatives are recorded here so the policy is not misrepresented.
- **Impact Scope**: Repository ruleset `Protect main` (id `30841402`, outside the repository), `.github/workflows/sync-releases.yml`, `.github/workflows/ci.yml`, `.github/workflows/deploy-pages.yml`, `scripts/guards/check-ci-gates.mjs`, `scripts/run-stress-test.mjs`, `quality/RELEASE-POLICY.md`, `quality/SECURITY-POLICY.md`, `quality/QUALITY-STANDARDS.md`, `quality/GOVERNANCE-STRESS-TEST.md`, `architecture/DATA-SYNC-ARCHITECTURE.md`, `README.md`, `audit/phase-6-deployment-decisions.md`, `audit/phase-6-audit.md`.
- **Conditions for Re-evaluation**: The repository moves to an organization where the GitHub Actions app (or another app) can be a ruleset bypass actor; GitHub changes bypass support on user-owned repositories; the maintainers adopt PR-only change control (package A); a PAT/app-token secret becomes acceptable with explicit security review; or the sync workflow gains broader write scope.

---

## ADR-014: Adopt Mockup Design System (Space Grotesk + Inter, Updated `--dcm-*` Palette, Illustrative HTML UIs, Minimalist Shell)

- **Decision ID**: `ADR-014`
- **Title**: Adopt Mockup Design System (Space Grotesk + Inter, Updated `--dcm-*` Palette, Illustrative HTML UIs, Minimalist Shell)
- **Date**: `2026-12-30`
- **Status**: `Accepted`
- **Context**: The maintainer created a redesigned concept prototype in `.tmp/design-prototype/` (product-performs direction) to replace the original Phase 4 visual design, requesting a complete UI replacement while preserving the Astro 7 static architecture, symmetric bilingual routes, GitHub Releases sync, and automated governance guards.
- **Alternatives Considered**:
  1. **Keep the Phase 4 visual system (ADR-004)**: Preserves existing stylesheets and real screenshots, but does not match the maintainer's desired design direction. Rejected.
  2. **Replace the entire repo with the standalone prototype HTML + `data.js`**: Fast to preview, but loses static bilingual SEO routes, pushes 325 KB `data.js` to clients, duplicates both languages in each HTML file, and breaks automated governance checks. Rejected.
  3. **Migrate the mockup visual system into Astro 7 with `--dcm-*` tokens (Selected)**: Keeps Astro 7 SSG, Content Collections, symmetric `/zh-cn/` and `/en/` URLs, and CI/governance gates while fully adopting the new palette, typography, motion, HTML-drawn illustrative UIs, and minimalist shell.
- **Final Decision**: Supersede `ADR-004` and adopt the mockup design system mapped strictly into `--dcm-*` tokens in `src/styles/tokens.css`: light canvas `#F4F6FB` / elevated `#FFFFFF`, dark canvas `#050911` / elevated `#0B1322`, brand blue `#145AF3` (dark `#7BA4FF`), mint `#2FD597` / `#45E7A4`, dark stage surface tokens (`--dcm-stage*`), `16px` standard card radius, and `motion.css` transitions with `prefers-reduced-motion` fallbacks. Self-host `Space Grotesk` (display/headings) and `Inter` (body) `.woff2` fonts under `public/fonts/` with system CJK fallbacks, and serve the icon sprite from `public/icons.svg` (referenced via Astro `BASE_URL`). Remove all real main-repo screenshots, SVG diagrams, and community chart SVGs from the website; render all product UI displays as HTML-drawn illustrative interfaces explicitly labeled as illustrative. Adopt the single-entry 5-link `SiteHeader` (Features, Docs, Developers, Changelog, Community + locale/theme/mobile toggles; no header install button or search trigger) and minimalist brand-close `SiteFooter` (icon, slogan, large wordmark, MIT copyright and illustrative-UI notice; no repeated link columns). Maintain zero-FOUC `system | light | dark` theme switching (`dcm-theme`) and enforce zero raw color literals outside `src/styles/tokens.css`.
- **Rationale**: Delivers the exact visual identity and interactive feel approved by the maintainer while keeping Astro static performance, clean SEO, WCAG 2.1 AA contrast, and deterministic token enforcement intact.
- **Impact Scope**: `design/DESIGN-SYSTEM.md`, `design/UI-COMPONENTS.md`, `design/COMPONENT-CONTRACTS.md`, `design/INFORMATION-ARCHITECTURE.md`, `.governance/PROJECT-CHARTER.md`, `architecture/DIRECTORY-STRUCTURE.md`, `public/fonts/`, `public/icons.svg`, `public/images/`, `src/styles/`, `src/layouts/`, `src/components/`, `src/pages/`, `src/lib/home-interactions.ts`, `tests/e2e/`.
- **Conditions for Re-evaluation**: If self-hosted font weights or licensing terms change, if the maintainer chooses to reintroduce real screenshots or third-party diagrams, or if automated contrast/accessibility checks require palette adjustments.

---

## ADR-015: Retire Pagefind Static Search and Simplify Changelog to Compact Index

- **Decision ID**: `ADR-015`
- **Title**: Retire Pagefind Static Search and Simplify Changelog to Compact Index
- **Date**: `2026-12-30`
- **Status**: `Accepted`
- **Context**: In the approved `.tmp/design-prototype/` redesign, site-wide search (`search.html`, `⌘K` modal, search buttons, Pagefind) was intentionally removed to keep a minimalist single-entry navigation model, and the changelog page was streamlined to show the latest release highlights plus the 11 most recent releases with full history linked to GitHub Releases. The maintainer explicitly confirmed on `2026-12-30` to retire Pagefind static search, retain independent static bilingual URLs for Docs/Developers/Features, and remove the 60 per-release `/[lang]/changelog/[tag]/` static detail pages.
- **Alternatives Considered**:
  1. **Keep Pagefind and per-release detail pages alongside the new design**: Preserves legacy search and 60 release pages, but contradicts the approved minimalist prototype and adds unused UI/build complexity. Rejected.
  2. **Retire Pagefind search and simplify changelog to a compact index (Selected)**: Removes `pagefind`, `SearchModal.astro`, `search-controller.ts`, search tests, and `/[lang]/changelog/[tag]/`; keeps `src/data/releases.json` + `src/data/release-summaries.json` as the data source for `/[lang]/changelog/` and links full history to GitHub Releases.
  3. **Adopt the prototype's client-side `data.js` + `?doc=<slug>` routing**: Rejected because independent static URLs (`/zh-cn/docs/<slug>/`, `/en/docs/<slug>/`) provide far better SEO, shareability, and initial load performance.
- **Final Decision**: Supersede `ADR-008` and amend `ADR-001` to retire Pagefind static search and the 60 per-release changelog detail pages. Remove `pagefind` from `package.json` build scripts and devDependencies, remove `SearchModal.astro`, `src/lib/search-controller.ts`, `tests/unit/search.test.ts`, and `tests/e2e/search.spec.ts` (executed in Phase 2), and remove `src/pages/[lang]/changelog/[tag].astro` (executed in Phase 3). Retain symmetric independent static bilingual routes for all Hub, Features (6 pairs), Docs (13 pairs), and Developers (9 pairs) pages — totaling **33 pairs / 66 localized pages / 2 special = 68 total HTML routes** (`66` localized URLs in `sitemap-0.xml`). Keep `src/data/releases.json` and `src/data/release-summaries.json` syncing via `ADR-005`/`ADR-010`/`ADR-013`, rendering the latest release highlights plus the 11 most recent releases on `/[lang]/changelog/` with links out to GitHub Releases for the full history.
- **Rationale**: Eliminates unused search runtime/build overhead and 60 redundant release HTML pages, cuts build complexity and HTML count nearly in half (`126 → 68`), and aligns the production site strictly with the maintainer-approved mockup while preserving clean bilingual static SEO for all documentation.
- **Impact Scope**: `.governance/PROJECT-CHARTER.md`, `design/UI-COMPONENTS.md`, `design/COMPONENT-CONTRACTS.md`, `design/INFORMATION-ARCHITECTURE.md`, `architecture/SITE-SITEMAP.md`, `architecture/SYSTEM-ARCHITECTURE.md`, `architecture/DIRECTORY-STRUCTURE.md`, `scripts/check-governance.mjs`, `scripts/check-dist-smoke.mjs`, `package.json`, `src/components/ui/SearchModal.astro`, `src/lib/search-controller.ts`, `src/pages/[lang]/changelog/`, `src/i18n/`, `tests/`.
- **Conditions for Re-evaluation**: If documentation volume grows substantially and users request instant site-wide search again (re-evaluate Pagefind via a new ADR), or if external links require permanent on-site per-release archive URLs.

---

## ADR-016: Allowlist Verified Discord Invite and Add Voluntary Author Support Section

- **Decision ID**: `ADR-016`
- **Title**: Allowlist Verified Discord Invite (`https://discord.gg/bQRM3YVTKw`) and Add Voluntary Author Support Section (GitHub Sponsors + Upstream WeChat Tip QR)
- **Date**: `2026-12-31`
- **Status**: `Accepted`
- **Context**: Upstream `xiajiajun516/dsh-config-manager` merged PR `#285` (commits `ce3620d7` / `8f3b31e6`) adding the official Discord community invite (`https://discord.gg/bQRM3YVTKw`) and PR `#284` (commits `06bf894d` / `5d40cd17` / `58aa2a96`, plus `.github/FUNDING.yml`) adding voluntary author support via GitHub Sponsors (`https://github.com/sponsors/xiajiajun516`) and a compact WeChat tip QR image (`src/client/about/assets/wechat-tip-qr.png`). Previously, Guard 7 (`scripts/guards/check-feature-truthfulness.mjs`) and `scripts/check-dist-smoke.mjs` blocked all Discord links unconditionally to prevent fabricated invites, and `ADR-014` removed all legacy screenshots/diagrams in favor of HTML-drawn illustrative UI fragments.
- **Alternatives Considered**:
  1. **Remove the Discord link guard completely**: Unacceptable because it would stop blocking fabricated or stale Discord invite links. Rejected.
  2. **Keep blocking all Discord links and omit author support**: Prevents the website from matching verified upstream community and funding channels requested by the maintainer. Rejected.
  3. **Upgrade the guard to a verified-invite allowlist and add a scoped non-UI QR asset (Selected)**: Allows only the exact upstream-verified invite `https://discord.gg/bQRM3YVTKw`, continues blocking every other Discord invite URL, and documents the read-only copy of `wechat-tip-qr.png` under `public/images/support/` while keeping the zero-real-product-screenshot policy of `ADR-014` intact.
- **Final Decision**: Allowlist exactly `https://discord.gg/bQRM3YVTKw` in `scripts/guards/check-feature-truthfulness.mjs` and `scripts/check-dist-smoke.mjs` while continuing to reject all `discord.com/invite/` URLs and any other `discord.gg/` invite code (verified with positive/negative stress-test cases `ST-24`, `ST-43`, `ST-44`). Add the verified Discord community entry and a voluntary Support the Author section (`https://github.com/sponsors/xiajiajun516` plus read-only copied `public/images/support/wechat-tip-qr.png`) to both `/zh-cn/community/` and `/en/community/`, plus restrained `Discord` and `支持作者` / `Sponsor` links in `SiteFooter.astro`. Preserve the zero-product-screenshot principle of `ADR-014`; `wechat-tip-qr.png` is explicitly classified as a scannable payment/community QR asset rendered inside a bright quiet-zone frame (`--dcm-invert-bg`) for dark-mode scan reliability.
- **Rationale**: Keeps the website truthful and synchronized with verified upstream community/funding channels without weakening truthfulness protections against fabricated invite URLs or altering the minimalist visual system.
- **Impact Scope**: `.governance/DECISIONS.md`, `.governance/DRIFT-PREVENTION.md`, `docs/SOURCE-OF-TRUTH.md`, `docs/BILINGUAL-CONTENT-MAP.md`, `architecture/INTEGRATION-CONTRACTS.md`, `quality/GOVERNANCE-STRESS-TEST.md`, `public/images/PROVENANCE.md`, `public/images/support/wechat-tip-qr.png`, `scripts/guards/check-feature-truthfulness.mjs`, `scripts/run-stress-test.mjs`, `scripts/check-dist-smoke.mjs`, `src/pages/[lang]/community.astro`, `src/components/layout/SiteFooter.astro`, `src/styles/pages.css`, `src/styles/app.css`, `tests/e2e/site.spec.ts`.
- **Conditions for Re-evaluation**: If upstream changes or revokes the Discord invite URL, changes the GitHub Sponsors handle, replaces the WeChat tip QR image, or adds new community/funding platforms requiring verification.

---

## ADR-017: Allow Unattended Sync Fallback for Newly Released Tags While Retaining Strict Validation on Curated Digests

- **Decision ID**: `ADR-017`
- **Title**: Allow Unattended Sync Fallback for Newly Released Tags While Retaining Strict Validation on Curated Digests (Amends `ADR-010`)
- **Date**: `2026-12-31`
- **Status**: `Accepted`
- **Context**: Manually triggering `sync-releases.yml` (run `52985663708`) after upstream published `v0.21.0` (`2026-12-31T14:42:14Z`) fetched the new release cleanly, pushing `v0.2.2` out of the 30-release window, but failed `npm test` on two assertions in `tests/unit/github.test.ts`: a hardcoded `'v0.20.0'` assertion (line 77) and the `ADR-010` exact 30-tag parity gate requiring a hand-curated entry in `src/data/release-summaries.json` before any snapshot commit could proceed. The maintainer explicitly selected Option B on `2026-12-31` so new upstream releases sync and deploy automatically without blocking on manual digest edits.
- **Alternatives Considered**:
  1. **Keep the strict 30-tag parity blocker (`ADR-010`, Option A)**: Guarantees every published release has a manually reviewed digest before deployment, but blocks unattended release sync whenever upstream ships a new version. Not selected.
  2. **Drop all digest validation**: Would allow malformed or CJK-polluted English digests to slip into `release-summaries.json` unnoticed. Rejected.
  3. **Validate curated digests strictly while allowing uncurated future releases to fall back to hardened `summarizeRelease()` (Option B, Selected)**: Preserves strict quality checks on every curated entry, eliminates hardcoded tag assertions, and allows newly released tags to sync and deploy automatically using locale-aware extraction with CJK sanitization for English.
- **Final Decision**: Amend `ADR-010` so that: (1) `tests/unit/github.test.ts` removes hardcoded latest-tag assertions; (2) every curated entry present in `src/data/release-summaries.json` remains strictly validated (both locales present, length bounds, 1–4 highlights, equal highlight counts, zero CJK ideographs/punctuation in English, Chinese text in `zh-cn`); (3) synced releases not yet present in `release-summaries.json` (and historical curated entries that roll off the 30-release window) are allowed to sync and publish cleanly via `getReleaseDigest()` → `summarizeRelease()`; and (4) `summarizeRelease()` selects bilingual continuation lines per locale and strips/falls back any residual CJK from English summaries and highlights so automated English changelog pages remain CJK-free.
- **Rationale**: Delivers truly unattended release synchronization as requested by the maintainer while preserving high quality for all curated digests and preventing CJK leakage on English changelog pages during automated fallback.
- **Impact Scope**: `.governance/DECISIONS.md`, `docs/RELEASE-SUMMARIES.md`, `src/lib/github.ts`, `src/data/release-summaries.json`, `tests/unit/github.test.ts`.
- **Conditions for Re-evaluation**: If automated fallback summaries prove misleading on complex upstream release formats, if the maintainer decides to reinstate a mandatory human-review gate before publishing new releases, or if upstream changes its bilingual release-note structure.
