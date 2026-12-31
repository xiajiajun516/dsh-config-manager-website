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

| Governance Rule | Active Phase 0–3 Check | CI Check (Phase 4–5) | Manual Review Required? |
| --- | --- | --- | --- |
| Required governance files & non-stub depth | `scripts/check-governance.mjs` | Same (runs in every CI job) | Periodic quality audit |
| Relative markdown links in governance docs | `scripts/check-governance.mjs` | `scripts/check-governance.mjs` + `scripts/check-dist-smoke.mjs` + `scripts/check-external-links.mjs` | Verify external link intent |
| Design token violations (raw hex/rgb/hsl) | `scripts/guards/check-design-tokens.mjs` | Same on `src/` | Visual harmony & contrast feel |
| Component reuse & unregistered UI primitives | `scripts/guards/check-component-reuse.mjs` | Same on `src/` | Verify no duplicated UX patterns |
| ADR 10-field integrity & stack lock | `scripts/guards/check-adr-constraints.mjs` | Same + `package.json` check | Judge soundness of rationale |
| Content frontmatter, naming, heading order, code fences | `scripts/guards/check-content-standards.mjs` | Same + Astro Zod schema | Verify accuracy of `sourceRef` |
| Bilingual slug, `sourceHash` & UI key parity | `scripts/guards/check-bilingual-parity.mjs` | Same on `src/content/` + `src/i18n/ui.ts` | Idiomatic tone & glossary fidelity |
| Main repo read-only boundary & forbidden write commands | `scripts/guards/check-main-repo-boundary.mjs` | Same on workflows/scripts | Confirm zero unauthorized edits |
| Feature truthfulness (only allowlisted verified Discord invite per ADR-016, no npm dm, no stale counts) | `scripts/guards/check-feature-truthfulness.mjs` | Same on `src/` | Cross-check nuanced claims vs code |
| CI quality thresholds & no-bypass policy (incl. SHA pinning, job-scoped deploy permissions) | `scripts/guards/check-ci-gates.mjs` | Same on `.github/workflows/` | Inspect permission scopes |
| Responsive layout & accessibility | Stress-tested spec | Playwright viewport suite + `axe-core` scan | Keyboard feel & screen-reader sanity |
| Screenshot privacy / secret exposure | Manual checklist | — | Visual inspection of every PNG |

## 4. Handling Detected Drift

When drift is discovered:
1. Record the finding explicitly (never patch silently and pretend it didn't exist).
2. Classify whether the **implementation drifted from the spec** (fix the code/content) or the **spec became outdated** (update via [`.governance/CHANGE-POLICY.md`](CHANGE-POLICY.md)).
3. Add or tighten an automated guard whenever the drift class is deterministic so it cannot recur.

## 5. Concurrent External Main-Repo Modification Policy

When another developer or sibling session is actively editing `dsh-config-manager` concurrently while website tasks run:

1. **Read-Only Capture**: Record the observed `HEAD`, `git status --porcelain=v1` paths/statuses, and SHA-256 hash of each file's diff (`git diff HEAD -- <path>` or raw content for untracked files) in `.governance/external-main-repo-baseline.json`.
2. **Never Touch**: Website Agents MUST NOT modify, revert, restore, stash, or clean those external files.
3. **Hash-Verified Boundary Check**: Pass `--baseline .governance/external-main-repo-baseline.json` to `scripts/guards/check-main-repo-boundary.mjs`. Matching baseline entries pass as acknowledged external state; externally committed/resolved entries pass; **any new dirty file or changed diff hash fails immediately**.
4. **No Blanket Ignore**: Never weaken `check-main-repo-boundary.mjs` to ignore arbitrary dirty files or remove `--baseline` strict mode.
