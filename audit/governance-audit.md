# Phase 0 Governance Audit Report

> **Audit Date**: `2026-12-29` · **Repository**: `dsh-config-manager-website` · **Phase**: Phase 0 (Project Governance System)

## 1. Established Specifications Inventory

All 30 governance, documentation, design, architecture, quality, and template specifications are established with substantive, project-specific rules:

| Area | Files Established | Primary Scope & Responsibility |
| --- | --- | --- |
| **Unified Entry** | [`AGENTS.md`](../AGENTS.md) | Mandatory reading order, hard boundaries, quick commands, document map. |
| **Governance Core** | [`.governance/PROJECT-CHARTER.md`](../.governance/PROJECT-CHARTER.md), [`PRINCIPLES.md`](../.governance/PRINCIPLES.md), [`AGENT-RULES.md`](../.governance/AGENT-RULES.md), [`CHANGE-POLICY.md`](../.governance/CHANGE-POLICY.md), [`DECISIONS.md`](../.governance/DECISIONS.md), [`DRIFT-PREVENTION.md`](../.governance/DRIFT-PREVENTION.md) | Charter lock, main-repo read-only boundary, 8 principles, Agent rules, 7-step change policy, ADR-001..ADR-005, pre/post-task drift checks. |
| **Documentation** | [`docs/DOCUMENTATION-STANDARDS.md`](../docs/DOCUMENTATION-STANDARDS.md), [`CONTENT-STRUCTURE.md`](../docs/CONTENT-STRUCTURE.md), [`TRANSLATION-POLICY.md`](../docs/TRANSLATION-POLICY.md), [`CONTENT-REVIEW.md`](../docs/CONTENT-REVIEW.md), [`SOURCE-OF-TRUTH.md`](../docs/SOURCE-OF-TRUTH.md) | Frontmatter schema, H2–H4 rules, fixed nav & collections, 1:1 `zh-cn`/`en` parity, factual review checklist, upstream precedence. |
| **Design System** | [`design/DESIGN-SYSTEM.md`](../design/DESIGN-SYSTEM.md), [`BRAND-GUIDELINES.md`](../design/BRAND-GUIDELINES.md), [`UI-COMPONENTS.md`](../design/UI-COMPONENTS.md), [`UX-PRINCIPLES.md`](../design/UX-PRINCIPLES.md), [`RESPONSIVE-RULES.md`](../design/RESPONSIVE-RULES.md), [`ACCESSIBILITY.md`](../design/ACCESSIBILITY.md) | Locked `--dcm-*` tokens (Light/Dark/System), `icon.svg` brand rules, 11 required UI components, UX flows, responsive breakpoints, WCAG 2.1 AA. |
| **Architecture** | [`architecture/SYSTEM-ARCHITECTURE.md`](../architecture/SYSTEM-ARCHITECTURE.md), [`DIRECTORY-STRUCTURE.md`](../architecture/DIRECTORY-STRUCTURE.md), [`TECHNOLOGY-DECISIONS.md`](../architecture/TECHNOLOGY-DECISIONS.md), [`INTEGRATION-CONTRACTS.md`](../architecture/INTEGRATION-CONTRACTS.md) | Astro 5 SSG, dependency direction, stack comparison matrix, upstream/GitHub API/Pages contracts. |
| **Quality & Ops** | [`quality/QUALITY-STANDARDS.md`](../quality/QUALITY-STANDARDS.md), [`TESTING-STRATEGY.md`](../quality/TESTING-STRATEGY.md), [`SECURITY-POLICY.md`](../quality/SECURITY-POLICY.md), [`RELEASE-POLICY.md`](../quality/RELEASE-POLICY.md) | 10 mandatory CI gates (no-bypass policy), 5-layer test strategy, least-privilege CI, deploy & rollback policy. |
| **Templates** | [`templates/PAGE-TEMPLATE.md`](../templates/PAGE-TEMPLATE.md), [`FEATURE-TEMPLATE.md`](../templates/FEATURE-TEMPLATE.md), [`ADR-TEMPLATE.md`](../templates/ADR-TEMPLATE.md), [`CHANGELOG-TEMPLATE.md`](../templates/CHANGELOG-TEMPLATE.md) | Reusable authoring templates aligned with all governance rules. |

## 2. Undecided / Deferred Decisions

The following decisions are intentionally kept open until Phase 1 audit findings and Phase 2 planning confirm final inputs:

| Item | Current Status | Resolution Phase |
| --- | --- | --- |
| **Final feature page list & grouping** | Drafted in [`docs/CONTENT-STRUCTURE.md`](../docs/CONTENT-STRUCTURE.md) | Phase 1–2 (gated by `audit/feature-matrix.md`) |
| **GitHub data sync cadence & caching** | **ADR-005** marked `Proposed` | Phase 2 (confirm daily vs dispatch schedule & whether snapshot commits via bot or PR) |
| **npm download counts display** | Disabled by default (only display if verified live source approved) | Phase 2 (Pending Confirmation) |
| **Discord / external community link** | Not confirmed in initial main repo scan; GitHub-only for now | Phase 1 (`audit/project-audit.md`) |
| **Screenshot reuse vs interactive demos** | Real screenshots from main repo prioritized | Phase 3 (visual design & asset selection) |
| **External link checker tool** | Evaluating Node script vs `lychee` / `htmltest` | Phase 5 (CI automation setup) |
| **Remote GitHub repo creation** | Kept local-only during Phase 0–1 | Phase 2 / Phase 6 |

## 3. Automation Coverage (Current vs Planned)

### Active in Phase 0
- **`scripts/check-governance.mjs`**:
  - Verifies existence and non-stub depth (≥ 300 bytes) of all 32 governance & Phase 0 audit files.
  - Verifies `AGENTS.md` links to core governance docs.
  - Verifies `design/DESIGN-SYSTEM.md` defines Light/Dark color, typography, spacing, radius, shadow, breakpoint, motion, and reduced-motion markers.
  - Verifies `design/UI-COMPONENTS.md` defines all 11 mandatory components (`Button`, `Navigation`, `Card`, `Dialog`, `Tabs`, `Dropdown`, `Search`, `Code Block`, `Alert`, `Table`, `Footer`).
  - Verifies `.governance/DECISIONS.md` and `templates/ADR-TEMPLATE.md` include all 4 ADR statuses.
  - Verifies all relative markdown links across governance, template, and audit files resolve to existing files.

### Planned for Phase 2–5 CI
- `astro check` + `tsc --noEmit` (strict TypeScript + UI dictionary key parity).
- Astro Content Collections Zod schema validation (mandatory frontmatter).
- `scripts/check-css-tokens.mjs` (bans raw `#hex`/`rgb()`/`rgba()` outside `src/styles/tokens.css`).
- `scripts/check-translations.mjs` (1:1 `zh-cn` ↔ `en` pairing & `sourceHash` freshness).
- `pagefind --site dist` (static bilingual search index generation).
- `node:test` unit tests (routing, locale detection, base-path helper, GitHub snapshot fallback).
- Internal/external link checker on built `dist/`.
- Playwright E2E + responsive matrix (`375`, `768`, `1024`, `1440`) + `axe-core` WCAG 2.1 AA scan.
- Dependabot + GitHub Actions least-privilege audit.

## 4. Rules That Cannot Be Fully Automated

| Rule | Why Not Fully Automatable | Compensating Control |
| --- | --- | --- |
| **Semantic translation quality** | Automated checks detect missing keys/slugs/hash mismatches, not stiff phrasing or subtle technical mistranslation. | Glossary in `DOCUMENTATION-STANDARDS.md` §9 + human/editorial review (`CONTENT-REVIEW.md`). |
| **Visual taste, hierarchy & balance** | CSS token guards prevent illegal colors, but cannot judge composition, whitespace rhythm, or readability feel. | Phase 3 design review + multi-viewport Light/Dark screenshot inspection. |
| **Upstream code-to-doc truthfulness** | Detecting every nuanced behavioral mismatch between plugin source code and prose requires reading code/tests. | Phase 1 `audit/feature-matrix.md` baseline + release-triggered review checklist. |
| **Architectural trade-off soundness** | Scripts cannot evaluate whether a new abstraction or dependency is justified vs over-engineered. | ADR 10-field template + `CHANGE-POLICY.md` review before merge. |
| **Screenshot privacy / secret exposure** | Raster PNG images cannot be reliably scanned by regex alone. | Manual inspection before copying any PNG into `public/images/`. |

## 5. Future Drift Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| **Docs lagging behind upstream plugin releases** | High | High | Track `sourceHash` per page + scheduled `sync-releases.yml` check raising review checklists on new releases. |
| **Chinese & English pages diverging over time** | High | High | Same-PR bilingual rule + `check-translations.mjs` failing CI on missing slugs or mismatched `sourceHash`. |
| **Agents inventing ad-hoc CSS colors/components** | Medium | High | `AGENTS.md` reading order + `check-css-tokens.mjs` + `UI-COMPONENTS.md` admission rule. |
| **README/upstream drift copied blindly into site** | Medium | High | Strict precedence order in `SOURCE-OF-TRUTH.md` (Code & Tests > Contracts > Docs > README). |
| **GitHub API rate limits breaking builds** | Medium | Medium | Build-time snapshot JSON with graceful preservation/degraded state (ADR-005). |
| **Silent bypassing of CI checks** | Low | Critical | No-bypass policy in `QUALITY-STANDARDS.md` + PR review checking workflow diffs for `continue-on-error`. |
