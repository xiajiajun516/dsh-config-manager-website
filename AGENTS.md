# AGENTS.md — DSH Config Manager Website

> **Unified entry point for all developers, AI Agents, and automated tools working in `dsh-config-manager-website`.**
> **所有开发者、AI Agent 与自动化工具在本仓库执行任何任务前的统一入口。**

## 1. Mandatory Pre-Task Reading Order

Before executing **any** task (planning, writing copy, editing UI, updating docs, adding dependencies, or changing CI), you MUST read in order:

1. [`AGENTS.md`](AGENTS.md) — This entry point and hard boundaries.
2. [`.governance/PROJECT-CHARTER.md`](.governance/PROJECT-CHARTER.md) — Product positioning, repo boundaries, languages, non-goals, and charter lock rules.
3. [`.governance/AGENT-RULES.md`](.governance/AGENT-RULES.md) — Operational rules for AI Agents and automated tooling.
4. Domain specifications relevant to your task:
   - Design / UI / CSS / Accessibility: [`design/DESIGN-SYSTEM.md`](design/DESIGN-SYSTEM.md), [`design/UI-COMPONENTS.md`](design/UI-COMPONENTS.md), [`design/RESPONSIVE-RULES.md`](design/RESPONSIVE-RULES.md), [`design/ACCESSIBILITY.md`](design/ACCESSIBILITY.md)
   - Docs / Copy / Translation: [`docs/DOCUMENTATION-STANDARDS.md`](docs/DOCUMENTATION-STANDARDS.md), [`docs/CONTENT-STRUCTURE.md`](docs/CONTENT-STRUCTURE.md), [`docs/TRANSLATION-POLICY.md`](docs/TRANSLATION-POLICY.md), [`docs/SOURCE-OF-TRUTH.md`](docs/SOURCE-OF-TRUTH.md)
   - Architecture / Data / Build / Deploy: [`architecture/SYSTEM-ARCHITECTURE.md`](architecture/SYSTEM-ARCHITECTURE.md), [`architecture/DIRECTORY-STRUCTURE.md`](architecture/DIRECTORY-STRUCTURE.md), [`architecture/TECHNOLOGY-DECISIONS.md`](architecture/TECHNOLOGY-DECISIONS.md), [`architecture/INTEGRATION-CONTRACTS.md`](architecture/INTEGRATION-CONTRACTS.md)
   - Quality / Testing / Security / Release: [`quality/QUALITY-STANDARDS.md`](quality/QUALITY-STANDARDS.md), [`quality/TESTING-STRATEGY.md`](quality/TESTING-STRATEGY.md), [`quality/SECURITY-POLICY.md`](quality/SECURITY-POLICY.md), [`quality/RELEASE-POLICY.md`](quality/RELEASE-POLICY.md)
5. [`.governance/DECISIONS.md`](.governance/DECISIONS.md) — Accepted and proposed Architecture Decision Records (ADRs).
6. [`.governance/DRIFT-PREVENTION.md`](.governance/DRIFT-PREVENTION.md) — Mandatory pre-task and post-task drift checklists.

## 2. Hard Boundaries (Non-Negotiable)

- **Main repository is read-only**: Never create, modify, delete, commit, release, or alter workflows/docs inside `xiajiajun516/dsh-config-manager` (`../dsh-config-manager`) from website tasks.
- **Facts first, zero fabrication**: Never invent features, flags, APIs, download counts, star counts, compatibility claims, performance benchmarks, or fake screenshots. Every factual claim must trace to [`docs/SOURCE-OF-TRUTH.md`](docs/SOURCE-OF-TRUTH.md).
- **Reuse before creating**: Always check [`design/UI-COMPONENTS.md`](design/UI-COMPONENTS.md) and [`design/DESIGN-SYSTEM.md`](design/DESIGN-SYSTEM.md) before creating any component, style, or token.
- **Bilingual parity**: Every user-facing page and UI string must ship in both Simplified Chinese (`zh-CN`) and English (`en`) in the same change set per [`docs/TRANSLATION-POLICY.md`](docs/TRANSLATION-POLICY.md).
- **No silent bypass**: Never disable lint, type checks, tests, link checks, CSS token guards, or translation checks to obtain a false green status.
- **No unapproved dependencies or stack swaps**: Do not add runtime/build dependencies or alter the core stack without following [`.governance/CHANGE-POLICY.md`](.governance/CHANGE-POLICY.md) and recording an ADR.
- **Strict scope discipline**: Do not modify unrelated files or refactor working modules outside the assigned task.
- **Escalate flawed rules, never ignore them**: If a specification appears outdated or contradictory, document a change proposal per [`.governance/CHANGE-POLICY.md`](.governance/CHANGE-POLICY.md) instead of silently deviating.

## 3. Governance & Verification Commands

| Phase | Command | Purpose |
| --- | --- | --- |
| Phase 0+ (Active) | `node scripts/check-governance.mjs` | Validates governance file presence, non-stub depth, required sections, token definitions, 11 UI components, ADR statuses, guard scripts, and relative markdown links. |
| Phase 3+ (Active) | `node scripts/run-stress-test.mjs` | Adversarial Governance Stress Test verifying all 8 guard scripts in `scripts/guards/` fail on violations and pass on compliant fixtures + live repo checks. |
| Phase 5.1+ (Active) | `npm run lint` | G3 lint gate: ESLint 10 flat config (`@eslint/js`, typescript-eslint, eslint-plugin-astro) over source, scripts, tests and configs with zero warnings allowed; runs in CI and deploy verification. |
| Phase 5+ (Active) | `npm run test:e2e` / `npm run check:links` | Playwright Chromium E2E, responsive, keyboard, axe-core WCAG 2.1 AA and lab performance checks; external link/subresource verification. Reports in `playwright-report/` and `test-results/`. |
| Phase 5.1+ (Active) | `npm run check:all` | Full local gate ladder: governance, guards, stress, lint, typecheck, unit tests, build + Pagefind, dist smoke, external links, browser tests. |

## 4. Document Map

- Governance: [`.governance/PROJECT-CHARTER.md`](.governance/PROJECT-CHARTER.md) · [`.governance/PRINCIPLES.md`](.governance/PRINCIPLES.md) · [`.governance/AGENT-RULES.md`](.governance/AGENT-RULES.md) · [`.governance/CHANGE-POLICY.md`](.governance/CHANGE-POLICY.md) · [`.governance/DECISIONS.md`](.governance/DECISIONS.md) · [`.governance/DRIFT-PREVENTION.md`](.governance/DRIFT-PREVENTION.md)
- Docs Standards: [`docs/DOCUMENTATION-STANDARDS.md`](docs/DOCUMENTATION-STANDARDS.md) · [`docs/CONTENT-STRUCTURE.md`](docs/CONTENT-STRUCTURE.md) · [`docs/BILINGUAL-CONTENT-MAP.md`](docs/BILINGUAL-CONTENT-MAP.md) · [`docs/TRANSLATION-POLICY.md`](docs/TRANSLATION-POLICY.md) · [`docs/CONTENT-REVIEW.md`](docs/CONTENT-REVIEW.md) · [`docs/SOURCE-OF-TRUTH.md`](docs/SOURCE-OF-TRUTH.md) · [`docs/RELEASE-SUMMARIES.md`](docs/RELEASE-SUMMARIES.md)
- Design System: [`design/DESIGN-SYSTEM.md`](design/DESIGN-SYSTEM.md) · [`design/DESIGN-IMPLEMENTATION.md`](design/DESIGN-IMPLEMENTATION.md) · [`design/INFORMATION-ARCHITECTURE.md`](design/INFORMATION-ARCHITECTURE.md) · [`design/BRAND-GUIDELINES.md`](design/BRAND-GUIDELINES.md) · [`design/UI-COMPONENTS.md`](design/UI-COMPONENTS.md) · [`design/COMPONENT-CONTRACTS.md`](design/COMPONENT-CONTRACTS.md) · [`design/UX-PRINCIPLES.md`](design/UX-PRINCIPLES.md) · [`design/RESPONSIVE-RULES.md`](design/RESPONSIVE-RULES.md) · [`design/ACCESSIBILITY.md`](design/ACCESSIBILITY.md)
- Architecture: [`architecture/SYSTEM-ARCHITECTURE.md`](architecture/SYSTEM-ARCHITECTURE.md) · [`architecture/SITE-SITEMAP.md`](architecture/SITE-SITEMAP.md) · [`architecture/DATA-SYNC-ARCHITECTURE.md`](architecture/DATA-SYNC-ARCHITECTURE.md) · [`architecture/DIRECTORY-STRUCTURE.md`](architecture/DIRECTORY-STRUCTURE.md) · [`architecture/TECHNOLOGY-DECISIONS.md`](architecture/TECHNOLOGY-DECISIONS.md) · [`architecture/INTEGRATION-CONTRACTS.md`](architecture/INTEGRATION-CONTRACTS.md)
- Quality: [`quality/QUALITY-STANDARDS.md`](quality/QUALITY-STANDARDS.md) · [`quality/GOVERNANCE-STRESS-TEST.md`](quality/GOVERNANCE-STRESS-TEST.md) · [`quality/TESTING-STRATEGY.md`](quality/TESTING-STRATEGY.md) · [`quality/SECURITY-POLICY.md`](quality/SECURITY-POLICY.md) · [`quality/RELEASE-POLICY.md`](quality/RELEASE-POLICY.md)
- Templates: [`templates/PAGE-TEMPLATE.md`](templates/PAGE-TEMPLATE.md) · [`templates/FEATURE-TEMPLATE.md`](templates/FEATURE-TEMPLATE.md) · [`templates/ADR-TEMPLATE.md`](templates/ADR-TEMPLATE.md) · [`templates/CHANGELOG-TEMPLATE.md`](templates/CHANGELOG-TEMPLATE.md)
- Audits: [`audit/governance-audit.md`](audit/governance-audit.md) · [`audit/governance-validation.md`](audit/governance-validation.md) · [`audit/governance-stress-test-report.md`](audit/governance-stress-test-report.md) · [`audit/project-audit.md`](audit/project-audit.md) · [`audit/feature-matrix.md`](audit/feature-matrix.md) · [`audit/documentation-audit.md`](audit/documentation-audit.md) · [`audit/technical-findings.md`](audit/technical-findings.md)
