# Quality Standards & CI Gates

> Defines mandatory quality thresholds and the automated CI gate ladder for `dsh-config-manager-website`.
> **No-Bypass Policy**: Any failing gate MUST fail CI loudly. Disabling checks, removing tests, suppressing errors, weakening thresholds, or adding `continue-on-error: true` to fake green builds is strictly forbidden.

## 1. Mandatory Quality Gates

| # | Gate | Purpose | Fail Condition | Active Phase |
| --- | --- | --- | --- | --- |
| G1 | **Governance Check** (`node scripts/check-governance.mjs`) | Validates required governance files, non-stub depth, token specs, 11 UI components, ADR statuses, and governance relative links. | Any missing file, stub, missing rule section, or dead relative link. | **Phase 0 (Active)** |
| G2 | **Lint / Format Check** | Enforces consistent TS/Astro/Markdown formatting and catches common errors. | Any lint error or formatting violation. | Phase 4–5 |
| G3 | **Type Check** (`astro check && tsc --noEmit`) | Verifies strict TypeScript across pages, layouts, components, i18n, and scripts. | Any TS or Astro diagnostic error. | Phase 4–5 |
| G4 | **Content Validation** (Astro Content Collections Zod) | Verifies required frontmatter metadata, valid `lang`, `status`, dates, and unique slugs. | Any invalid/missing frontmatter field. | Phase 4–5 |
| G5 | **CSS Token Guard** (`node scripts/check-css-tokens.mjs`) | Enforces zero raw `#hex` / `rgb()` / `rgba()` color literals outside `src/styles/tokens.css`. | Any unauthorized color literal or token violation. | Phase 4–5 |
| G6 | **Translation Parity Check** (`node scripts/check-translations.mjs`) | Ensures 1:1 `zh-cn` ↔ `en` content files, identical UI dictionary keys, and matching `sourceHash`. | Any single-language page, missing key, or mismatched hash. | Phase 4–5 |
| G7 | **Production Build + Pagefind** (`astro build && pagefind --site dist`) | Confirms full static site compiles and bilingual search index builds cleanly. | Build error or missing search index output. | Phase 4–5 |
| G8 | **Unit Tests** (`node --test tests/unit/*.test.ts`) | Verifies routing, language detection, base-path helper, GitHub snapshot fallback, and utility logic. | Any failing assertion. | Phase 4–5 |
| G9 | **Link Check** | Validates every internal route, anchor, image asset, and critical external link in built `dist/`. | Any broken internal link, missing asset, or 404 external link (explicitly allowlisted only for rate-limited/auth-gated hosts). | Phase 5 |
| G10 | **Accessibility & Responsive E2E** (Playwright + `axe-core`) | Verifies core user flows, theme switching, language switch/persistence, search, zero horizontal overflow (375/768/1024/1440), and WCAG 2.1 AA. | Any flow failure, horizontal overflow, or critical/serious `axe-core` violation. | Phase 5–6 |

## 2. Rule ↔ Gate Traceability

- `PRINCIPLES.md` P1 (Rules Before Product) → **G1**
- `PRINCIPLES.md` P2 (Facts First) → Content review + **G4** + Release sync audit
- `PRINCIPLES.md` P5 (Token Consistency) → **G1** + **G5** + **G10**
- `PRINCIPLES.md` P6 (Bilingual Parity) → **G3** + **G4** + **G6** + **G10**
- `PRINCIPLES.md` P8 (Explicit Failure) → No-bypass policy across **G1–G10**

## 3. CI Execution Order

`G1 → G2 → G3 → G5 → G6 → G7 (includes G4) → G8 → G9 → G10 → Deploy GitHub Pages (main only)`

Deployment to GitHub Pages MUST depend on ALL required gates succeeding (`needs: verify`).

## 4. Non-Automatable Standards

Standards that require human/Agent judgment (semantic translation quality, visual polish, upstream code-to-doc fidelity, architectural trade-offs) are tracked explicitly in [`audit/governance-audit.md`](../audit/governance-audit.md) and reviewed via [`docs/CONTENT-REVIEW.md`](../docs/CONTENT-REVIEW.md).
