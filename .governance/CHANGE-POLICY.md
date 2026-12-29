# Specification Change Policy

> Controls how governance rules, architecture constraints, design tokens, documentation standards, and quality gates evolve without causing drift.
> **Scope**: All changes to files under `.governance/`, `design/`, `architecture/`, `quality/`, `docs/*-STANDARDS.md`, `docs/CONTENT-STRUCTURE.md`, `docs/TRANSLATION-POLICY.md`, `docs/SOURCE-OF-TRUTH.md`, and `templates/`.

## 1. Change Classification

| Change Type | Examples | ADR Required? | Approval Level |
| --- | --- | --- | --- |
| **General Content Change** | Fixing a typo, updating a guide for a new main-repo patch release, adding a paired bilingual docs page inside existing categories, updating release snapshots. | **No** | Standard PR review + passing CI |
| **Minor Spec Clarification** | Clarifying wording in a doc guideline, adding an example to a template, adding a glossary term without changing existing rules. | **No** | PR review + governance validator |
| **Design Token Addition / Adjustment** | Modifying color contrast values, spacing scale, typography scale, border radii, breakpoints, or motion timings in [`design/DESIGN-SYSTEM.md`](../design/DESIGN-SYSTEM.md). | **Yes** (if breaking or palette/scale shift) | Maintainer review + contrast verification + CSS guard update |
| **Governance / Architecture / Stack Change** | Modifying [`PROJECT-CHARTER.md`](PROJECT-CHARTER.md), changing core framework/dependencies, altering URL/i18n structure, changing deployment/search/data-sync architecture, changing CI gate policy, adding/renaming top-level content directories. | **Yes (Mandatory)** | Formal ADR (`Accepted`) + maintainer approval |

## 2. Mandatory 7-Step Modification Workflow

Any important specification change MUST complete all 7 steps in order:

1. **State the Reason**: Explain the concrete problem, evidence, or requirement driving the change (e.g., accessibility failure, upstream DSH change, maintainer feedback).
2. **Analyze Impact Scope**: List every file, component, content page, workflow, script, and user-facing URL affected.
3. **Check Cross-Spec Conflicts**: Verify consistency against `PROJECT-CHARTER.md`, `PRINCIPLES.md`, `DESIGN-SYSTEM.md`, `SYSTEM-ARCHITECTURE.md`, `CONTENT-STRUCTURE.md`, `TRANSLATION-POLICY.md`, and existing ADRs in `DECISIONS.md`.
4. **Update Target Specifications**: Edit the canonical specification files (never patch only downstream copies).
5. **Update ADR (When Applicable)**: Append a new ADR (using [`templates/ADR-TEMPLATE.md`](../templates/ADR-TEMPLATE.md)) to [`.governance/DECISIONS.md`](DECISIONS.md). If replacing an older decision, change the old ADR's status to `Superseded` (referencing the new ADR ID) — **never delete historical ADRs**.
6. **Update Automated Checks**: Update `scripts/check-governance.mjs`, Zod schemas, CSS token guards, translation checks, or CI workflows so the new rule is enforced mechanically where possible.
7. **Verify Backward Compatibility**: Confirm existing pages, URLs, translations, components, and tests still pass under the updated specification — or execute and verify the required migration in the same PR.

## 3. Emergency Hotfix Exception

If a production website outage or security issue requires an immediate fix before full documentation updates:
- Keep the code change minimal and strictly scoped to the outage/vulnerability.
- Record a temporary note in the PR description explaining the deviation.
- Complete Steps 1–7 in a follow-up PR within 48 hours. Never skip security checks or secret scanning.

## 4. Verification

- `node scripts/check-governance.mjs` verifies cross-file links, required ADR statuses, and governance integrity after every specification edit.
- PR reviews confirm the 7 steps were followed for all classified changes.
