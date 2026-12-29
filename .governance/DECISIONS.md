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
- **Status**: `Accepted`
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
