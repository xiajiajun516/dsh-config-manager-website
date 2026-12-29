# Core Engineering & Governance Principles

> Every rule in this repository maps to one or more principles below. Each principle explicitly defines its **Scope**, **Enforcement**, and **Verification Method**.

## P1. Rules Before Product

- **Statement**: Establish governance, architecture, design tokens, documentation rules, and quality gates before writing website pages or components.
- **Scope**: All phases, especially repository bootstrap and major feature additions.
- **Enforcement**: Phase gating; Phase 0 must pass [`audit/governance-validation.md`](../audit/governance-validation.md) before Phase 1–6 execution.
- **Verification**: `node scripts/check-governance.mjs` exits `0` with all required governance documents populated.

## P2. Facts First (Zero Fabrication)

- **Statement**: Never invent features, CLI flags, API signatures, download numbers, star counts, compatibility claims, or screenshots. Unverified information must be labeled `Pending Confirmation` or `Unknown`.
- **Scope**: All website copy, metadata, changelog entries, developer docs, diagrams, and audit reports.
- **Enforcement**: Mandatory traceability to [`docs/SOURCE-OF-TRUTH.md`](../docs/SOURCE-OF-TRUTH.md) and Phase 1 code audit (`audit/feature-matrix.md`).
- **Verification**: Pre-publish checklist in [`docs/CONTENT-REVIEW.md`](../docs/CONTENT-REVIEW.md); automated checks for forbidden placeholder tokens (`TODO`, `TBD`, fake numbers) in Phase 5.

## P3. Single Source of Truth

- **Statement**: Each fact has exactly one canonical owner. Implementation lives in `xiajiajun516/dsh-config-manager`; website design tokens live in [`design/DESIGN-SYSTEM.md`](../design/DESIGN-SYSTEM.md); technical decisions live in [`.governance/DECISIONS.md`](DECISIONS.md).
- **Scope**: Documentation, design tokens, components, GitHub data snapshots, and navigation configuration.
- **Enforcement**: Prohibit duplicated definitions across pages; require imports from central config/data modules (`src/i18n/`, `src/styles/tokens.css`, `src/data/`).
- **Verification**: `scripts/check-governance.mjs` (Phase 0); CSS token guard, content schema validation, and link checking (Phase 4–5).

## P4. Restraint & Anti-Overengineering

- **Statement**: Choose mature, low-maintenance, static-first solutions. Only implement what is required; avoid unnecessary frameworks, abstractions, or dependencies.
- **Scope**: Technology selection, component architecture, build pipeline, and UI copy.
- **Enforcement**: Dependency admission policy in [`architecture/TECHNOLOGY-DECISIONS.md`](../architecture/TECHNOLOGY-DECISIONS.md); UX restraint rule in [`design/UX-PRINCIPLES.md`](../design/UX-PRINCIPLES.md).
- **Verification**: ADR review for any core stack/dependency change; code review checking component count and bundle JS weight.

## P5. Token-Driven Visual Consistency

- **Statement**: Every color, font, spacing step, radius, shadow, breakpoint, and animation duration consumes locked `--dcm-*` tokens. Pages must compose existing primitives from [`design/UI-COMPONENTS.md`](../design/UI-COMPONENTS.md).
- **Scope**: All CSS, Astro layouts/components, MDX custom components, and SVG diagrams authored for the website.
- **Enforcement**: Zero hardcoded hex/RGB values outside `src/styles/tokens.css`; zero one-off page-local component dialects.
- **Verification**: Automated CSS token guard (Phase 4–5) + visual/responsive checks across Desktop/Laptop/Tablet/Mobile.

## P6. Bilingual Parity by Construction

- **Statement**: Simplified Chinese (`zh-CN`) and English (`en`) are first-class peers with symmetric URL slugs, paired frontmatter metadata, and complete UI string coverage.
- **Scope**: All pages, docs, developer guides, navigation items, UI chrome, search index, and SEO `hreflang` tags.
- **Enforcement**: Same-PR bilingual requirement per [`docs/TRANSLATION-POLICY.md`](../docs/TRANSLATION-POLICY.md); Zod schema validation and translation checker.
- **Verification**: Automated translation parity guard (`scripts/guards/check-bilingual-parity.mjs`, active) failing on missing slugs, missing UI keys, or mismatched `sourceHash` flags.

## P7. Automation-First Enforcement

- **Statement**: Deterministic rules belong in scripts and CI checks rather than relying solely on human memory.
- **Scope**: Governance structure, markdown links, TypeScript types, content schemas, translation parity, CSS tokens, build integrity, internal/external links, and accessibility.
- **Enforcement**: Automated CI gates documented in [`quality/QUALITY-STANDARDS.md`](../quality/QUALITY-STANDARDS.md).
- **Verification**: GitHub Actions CI run status on every PR and push to `main`; non-automatable rules tracked explicitly in [`audit/governance-audit.md`](../audit/governance-audit.md).

## P8. Explicit Failure Over Silent Bypass

- **Statement**: Broken checks, failed API fetches, missing assets, or unverified assumptions must fail visibly or degrade transparently — never silently masked.
- **Scope**: CI workflows, build scripts, GitHub API sync scripts, client UI error/empty states, and Agent reporting.
- **Enforcement**: Ban `continue-on-error` masking on required checks; ban fake fallback metrics; require explicit degraded states when live GitHub data is unavailable.
- **Verification**: CI workflow audits (Phase 5) and runtime tests for degraded GitHub snapshot handling.
