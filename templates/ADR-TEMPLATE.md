# ADR Template

> Append new Architecture & Governance Decision Records to [`.governance/DECISIONS.md`](../.governance/DECISIONS.md) using this exact 10-field format.
> **Never delete existing ADRs.** To replace an older decision, mark the old ADR `Superseded` (citing the new ADR ID).

```markdown
## ADR-NNN: Short Descriptive Title

- **Decision ID**: `ADR-NNN`
- **Title**: Short descriptive title stating the decision
- **Date**: `YYYY-MM-DD`
- **Status**: `Proposed` | `Accepted` | `Deprecated` | `Superseded`
- **Context**: What problem, constraint, or requirement prompted this decision? Include concrete evidence.
- **Alternatives Considered**:
  1. **Alternative A**: Brief summary, pros, and cons.
  2. **Alternative B**: Brief summary, pros, and cons.
- **Final Decision**: Clear, unambiguous statement of what was chosen.
- **Rationale**: Why the chosen option best fits the project charter, constraints, and long-term maintenance goals.
- **Impact Scope**: Exact directories, specs, components, scripts, CI workflows, or user URLs affected.
- **Conditions for Re-evaluation**: Concrete triggers or evidence that would warrant revisiting or superseding this decision.
```

## Status Lifecycle

- `Proposed` — Drafted and awaiting review, audit evidence, or maintainer approval.
- `Accepted` — Active and binding on all contributors and AI Agents.
- `Deprecated` — No longer used for new work; retained for historical accuracy.
- `Superseded` — Replaced by a newer `Accepted` ADR (include: `Superseded by ADR-MMM`).
