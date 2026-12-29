# Quality Standards & CI Gates

> Defines mandatory quality thresholds and the automated CI gate ladder for `dsh-config-manager-website`.
> **No-Bypass Policy**: Any failing gate MUST fail CI loudly. Disabling checks, removing tests, suppressing errors, weakening thresholds, or adding `continue-on-error: true` to fake green builds is strictly forbidden.

## 1. Mandatory Quality Gates

| # | Gate | Purpose | Fail Condition | Active Phase |
| --- | --- | --- | --- | --- |
| G1 | **Governance Check** (`node scripts/check-governance.mjs`) | Validates required governance files, non-stub depth, token specs, 11 UI components, ADR statuses, guard scripts, and governance relative links. | Any missing file, stub, missing rule section, or dead relative link. | **Phase 0+ (Active)** |
| G2 | **Governance Stress Guards** (`scripts/guards/*.mjs`) | Runs all 8 modular guards (tokens, bilingual parity, content standards, component reuse, ADR constraints, main-repo boundary, feature truthfulness, CI gates). | Any rule violation in source, content, config, or workflows. | **Phase 3+ (Active)** |
| G3 | **Lint / Format Check** (`npm run lint` + Markdown structure guards) | ESLint 10 flat config (`@eslint/js` recommended, typescript-eslint recommended, eslint-plugin-astro flat recommended) over source, scripts, tests and configs with zero warnings allowed; Markdown structure (frontmatter, heading hierarchy, code fences) remains enforced by `check-content-standards` / `check-bilingual-parity` / `check-governance`. | Any lint error or warning, or any Markdown structure violation. | **Phase 5.1+ (Active)** |
| G4 | **Type Check** (`astro check && tsc --noEmit`) | Verifies strict TypeScript across pages, layouts, components, i18n, and scripts. | Any TS or Astro diagnostic error. | Phase 4–5 |
| G5 | **Content Validation** (Astro Content Collections Zod) | Verifies required frontmatter metadata, valid `lang`, `status`, dates, and unique slugs. | Any invalid/missing frontmatter field. | Phase 4–5 |
| G6 | **Production Build + Pagefind** (`astro build && pagefind --site dist`) | Confirms full static site compiles and bilingual search index builds cleanly. | Build error or missing search index output. | Phase 4–5 |
| G7 | **Unit Tests** (`node --test tests/unit/*.test.ts`) | Verifies routing, language detection, base-path helper, GitHub snapshot fallback, and utility logic. | Any failing assertion. | Phase 4–5 |
| G8 | **Link Check** | Validates every internal route, anchor, image asset, and critical external link in built `dist/`. | Any broken internal link, missing asset, or 404 external link (explicitly allowlisted only for rate-limited/auth-gated hosts). | **Phase 5+ (Active)** |
| G9 | **Accessibility & Responsive E2E** (Playwright + `axe-core`) | Verifies core user flows, theme switching, language switch/persistence, search, keyboard operation, zero horizontal overflow (375/768/1024/1440), and WCAG 2.1 AA. | Any flow failure, horizontal overflow, or critical/serious `axe-core` violation. | **Phase 5+ (Active)** |

## 2. Rule ↔ Gate Traceability

- `PRINCIPLES.md` P1 (Rules Before Product) → **G1** + **G2**
- `PRINCIPLES.md` P2 (Facts First) → Content review + **G2** (`check-feature-truthfulness`) + **G5** + Release sync audit
- `PRINCIPLES.md` P5 (Token Consistency) → **G1** + **G2** (`check-design-tokens`, `check-component-reuse`) + **G9**
- `PRINCIPLES.md` P6 (Bilingual Parity) → **G2** (`check-bilingual-parity`) + **G4** + **G5** + **G9**
- `PRINCIPLES.md` P8 (Explicit Failure) → No-bypass policy across **G1–G9** + **G2** (`check-ci-gates`)

## 3. CI Execution Order

`G1 → G2 → G3 (lint) → G4 → G6 (includes G5) → G7 → G8 (smoke + check:links) → G9 (Playwright + axe) → Deploy GitHub Pages (main only)`

Deployment to GitHub Pages MUST depend on ALL required gates succeeding (`needs: verify-and-build`).

> **Implementation status (`2026-12-29`, Phase 5.1)**: G1–G9 are all implemented and run in CI/`check:all`. G3 is `npm run lint` — ESLint 10.17.0 with `@eslint/js` 10.0.1, typescript-eslint 8.79.0 and eslint-plugin-astro 1.7.0 (flat config in `eslint.config.js`; zero warnings allowed; ADR-009); Markdown prose formatting is intentionally not handled by a separate formatter — Markdown structure is enforced by the existing content/bilingual/governance guards. G8 is `scripts/check-dist-smoke.mjs` (internal/SEO/build-output) plus `npm run check:links`; G9 is `npm run test:e2e` (Playwright Chromium + axe-core WCAG 2.1 AA + responsive + keyboard + performance). CI requires the lint gate (`check-ci-gates.mjs`, stress case ST-39), pins every GitHub Action to a full commit SHA, and scopes deploy permissions to the deploy job (ST-37/ST-38). Phase 6 adds enforcement for explicit deploy dispatch after `GITHUB_TOKEN`-pushed sync commits and credential-hardened verification checkouts (ST-40–ST-42, ADR-011).

## 4. Non-Automatable Standards

Standards that require human/Agent judgment (semantic translation quality, visual polish, upstream code-to-doc fidelity, architectural trade-offs) are tracked explicitly in [`audit/governance-audit.md`](../audit/governance-audit.md) and reviewed via [`docs/CONTENT-REVIEW.md`](../docs/CONTENT-REVIEW.md).
