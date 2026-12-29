# Agent Behavioral Rules

> Mandatory operating rules for AI Agents, coding assistants, and automated scripts operating in `dsh-config-manager-website`.
> **Scope**: All automated sessions and PRs. **Enforcement**: Prompt entry via [`AGENTS.md`](../AGENTS.md) + pre/post-task checks in [`.governance/DRIFT-PREVENTION.md`](DRIFT-PREVENTION.md) + CI gates.

## 1. Mandatory Pre-Task Reading

Before editing any file or running any write command, every Agent MUST read:
1. [`AGENTS.md`](../AGENTS.md)
2. [`.governance/PROJECT-CHARTER.md`](PROJECT-CHARTER.md)
3. [`.governance/AGENT-RULES.md`](AGENT-RULES.md) (this file)
4. Every domain specification relevant to the task (`design/`, `docs/`, `architecture/`, `quality/`)
5. Relevant decisions in [`.governance/DECISIONS.md`](DECISIONS.md)

## 2. Hard Operational Rules

| # | Rule | Concrete Requirement | Verification |
| --- | --- | --- | --- |
| A1 | **Reuse before creating** | Inspect `src/components/`, `src/layouts/`, `src/i18n/`, and [`design/UI-COMPONENTS.md`](../design/UI-COMPONENTS.md) before authoring new code or styles. Extend existing primitives when feasible. | Post-task checklist & code review |
| A2 | **Never alter standards unilaterally** | Do not modify `PROJECT-CHARTER.md`, `DESIGN-SYSTEM.md`, `DIRECTORY-STRUCTURE.md`, `TECHNOLOGY-DECISIONS.md`, or `QUALITY-STANDARDS.md` silently during an unrelated task. Follow [`.governance/CHANGE-POLICY.md`](CHANGE-POLICY.md). | Git diff review & ADR check |
| A3 | **Never bypass quality checks** | Never delete, skip, weaken, or wrap failing tests/linters/guards in `try/catch` or `continue-on-error` to simulate passing CI. | CI workflow & diff inspection |
| A4 | **Never fabricate project facts** | Cite concrete files, tests, releases, or tool outputs from [`docs/SOURCE-OF-TRUTH.md`](../docs/SOURCE-OF-TRUTH.md). Mark uncertain facts explicitly as `Pending Confirmation`, `Unknown`, or `Not Implemented`. | Content review & audit traceability |
| A5 | **Never add unapproved dependencies** | Before adding any npm package, verify the task cannot be solved cleanly with existing dependencies or platform APIs. Core runtime/build dependencies require an ADR in [`.governance/DECISIONS.md`](DECISIONS.md). | `package.json` diff & ADR check |
| A6 | **Strict scope control** | Only touch files required by the current task. Do not refactor unrelated working code or expand scope without explicit task justification. | `git diff --stat` review |
| A7 | **Never modify unrelated files** | Leave existing formatting, unrelated docs, and untouched modules alone. | `git status` & `git diff` |
| A8 | **Never make undocumented architecture shifts** | Any change to routing, i18n architecture, search engine, data-fetching strategy, hosting/base path, or content schema requires an updated architecture doc and ADR. | Architecture review & ADR check |
| A9 | **Protect the main repository** | `xiajiajun516/dsh-config-manager` is **strictly read-only** from website work. Never run write commands, edits, commits, tags, or workflow updates there. | `git -C ../dsh-config-manager status --short` must remain empty |
| A10 | **Zero secrets in repo** | Never commit tokens, API keys, cookies, passwords, `.env` files, or private user data. Use least-privilege `${{ secrets.GITHUB_TOKEN }}` in CI only. | Gitignore & security review |

## 3. Fact Verification Tags

When writing audits, drafts, or technical docs, Agents must tag claims clearly whenever ambiguity exists:

- **`Verified`** — Directly confirmed in main-repo source code, tests, official release, or live command output (cite exact path/command).
- **`Pending Confirmation`** — Plausible or referenced externally, not yet confirmed from primary code/owner.
- **`Not Implemented`** / **`Planned`** — Explicitly absent from current main-repo code; MUST NOT be described as available.
- **`Unknown`** — Evidence unavailable or conflicting; flag for maintainer resolution.

## 4. Escalation Rule (When a Spec Appears Wrong)

If an Agent discovers a specification conflict, outdated decision, or impractical rule:
1. **Stop** before silently violating the rule.
2. Document the exact conflict, evidence, and proposed improvement.
3. Follow the 7-step change workflow in [`.governance/CHANGE-POLICY.md`](CHANGE-POLICY.md) (or report to the maintainer if authorization is required).
4. Never quietly ignore the specification to finish faster.

## 5. Checkpoints & Reporting

At the end of every phase or multi-step task, report:
1. What was completed (with exact file links).
2. Key decisions made and why.
3. Issues, drifts, or blockers discovered (explicitly — never hidden).
4. Verification commands run and their actual outcomes.
5. Next phase plan and open questions requiring confirmation.
