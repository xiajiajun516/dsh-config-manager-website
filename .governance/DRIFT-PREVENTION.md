# Drift Prevention & Verification Workflow

> Prevents silent divergence in design, architecture, directory layout, documentation, translations, and product truthfulness across developers and AI Agents.
> **Scope**: Every task, PR, and automated update in `dsh-config-manager-website`.

## 1. Mandatory Pre-Task Check (4 Points)

Before writing code, editing docs, or modifying config, confirm:

1. **Specifications Checked**: Read [`AGENTS.md`](../AGENTS.md), [`.governance/PROJECT-CHARTER.md`](PROJECT-CHARTER.md), [`.governance/AGENT-RULES.md`](AGENT-RULES.md), and the relevant specs in `design/`, `docs/`, `architecture/`, `quality/`.
2. **Architecture Checked**: Verify target file placement and dependency direction against [`architecture/DIRECTORY-STRUCTURE.md`](../architecture/DIRECTORY-STRUCTURE.md) and [`architecture/SYSTEM-ARCHITECTURE.md`](../architecture/SYSTEM-ARCHITECTURE.md).
3. **Existing Components Checked**: Inspect existing primitives in [`design/UI-COMPONENTS.md`](../design/UI-COMPONENTS.md) and `src/components/` before creating anything new.
4. **ADRs Checked**: Review [`.governance/DECISIONS.md`](DECISIONS.md) to ensure the task does not contradict an `Accepted` decision.

## 2. Mandatory Post-Task Check (8 Points)

Before committing or declaring a task complete, verify:

1. **Design Consistency**: Only locked `--dcm-*` tokens used; Light/Dark/System themes respected; spacing, radii, typography, and breakpoints match [`design/DESIGN-SYSTEM.md`](../design/DESIGN-SYSTEM.md).
2. **Directory Compliance**: New/moved files sit in canonical directories defined in [`architecture/DIRECTORY-STRUCTURE.md`](../architecture/DIRECTORY-STRUCTURE.md); zero stray scratch files left behind.
3. **Component Reuse**: Existing UI primitives reused rather than duplicated; any newly introduced shared component is registered in [`design/UI-COMPONENTS.md`](../design/UI-COMPONENTS.md).
4. **Bilingual Consistency**: Both `zh-CN` and `en` content/UI keys updated in lockstep per [`docs/TRANSLATION-POLICY.md`](../docs/TRANSLATION-POLICY.md).
5. **Feature Truthfulness**: Every claim, version, CLI flag, tool name, compatibility note, and metric traces to [`docs/SOURCE-OF-TRUTH.md`](../docs/SOURCE-OF-TRUTH.md) and Phase 1 audit artifacts (`audit/feature-matrix.md`).
6. **Documentation Completeness**: Relevant specs, indexes, templates, and README notes updated; no dead links or stale counts introduced.
7. **Test & Build Results**: All applicable checks run and genuinely passing (no bypassed failures, no `continue-on-error` masking).
8. **ADR Necessity**: If any core stack, architecture, token scale, or governance rule changed, [`.governance/DECISIONS.md`](DECISIONS.md) has a matching ADR per [`.governance/CHANGE-POLICY.md`](CHANGE-POLICY.md).

## 3. Rule → Enforcement Mapping Matrix

| Governance Rule | Active Phase 0 Check | Planned Automated CI Check (Phase 2–5) | Manual Review Required? |
| --- | --- | --- | --- |
| Required governance files & non-stub depth | `scripts/check-governance.mjs` | Same (runs in every CI job) | Periodic quality audit |
| Relative markdown links in governance docs | `scripts/check-governance.mjs` | Full internal + external link checker (`dist/` + markdown) | Verify external link intent |
| `DESIGN-SYSTEM.md` token completeness | `scripts/check-governance.mjs` | CSS token guard banning raw hex/rgb outside `tokens.css` | Visual harmony & contrast review |
| `UI-COMPONENTS.md` 11-component coverage | `scripts/check-governance.mjs` | Component import/export check + Playwright checks | Verify no duplicated UX patterns |
| ADR statuses & 10-field integrity | `scripts/check-governance.mjs` | Same | Judge soundness of rationale |
| Directory layout compliance | Manual checklist | Directory shape guard script | Confirm new module placement |
| Content frontmatter & metadata schema | Spec defined | Astro Content Collections Zod schema build check | Verify accuracy of `sourceRef` |
| Bilingual slug & UI key parity | Spec defined | `scripts/check-translations.mjs` | Idiomatic tone & glossary fidelity |
| Stale translation detection | Spec defined | `sourceHash` / `lastVerified` drift check | Confirm semantic parity after edits |
| Main repo read-only boundary | `git -C ../dsh-config-manager status --short` | Separate repo isolation (no write tokens to main repo) | Confirm zero unauthorized edits |
| Feature & metric truthfulness | Phase 1 audit baseline | Upstream release sync diff + banned-placeholder scan | Cross-check claims vs code/tests |
| Responsive layout & accessibility | Spec defined | Playwright viewport suite + `axe-core` scan | Keyboard feel & screen-reader sanity |
| No secrets in repository | `.gitignore` | Secret scanning / Actions permission audit | Inspect workflow token scopes |

## 4. Handling Detected Drift

When drift is discovered:
1. Record the finding explicitly (never patch silently and pretend it didn't exist).
2. Classify whether the **implementation drifted from the spec** (fix the code/content) or the **spec became outdated** (update via [`.governance/CHANGE-POLICY.md`](CHANGE-POLICY.md)).
3. Add or tighten an automated guard whenever the drift class is deterministic so it cannot recur.
