# Content Review Guidelines

> Defines the factual, editorial, security, and parity review required before publishing any page or updating content on `dsh-config-manager-website`.

## 1. Pre-Publish Review Checklist

Every content PR or content-generation pass MUST verify:

- [ ] **Upstream Accuracy**: Every feature, CLI flag, tool name, section name, and compatibility range matches [`SOURCE-OF-TRUTH.md`](SOURCE-OF-TRUTH.md) and `audit/feature-matrix.md`.
- [ ] **Status Honesty**: Unreleased or experimental capabilities are never presented as stable. Features carry accurate status tags: `Implemented`, `Partial`, `Planned`, `Experimental`, `Deprecated`, or `Unknown`.
- [ ] **No Fabricated Numbers**: No invented stars, forks, download counts, user counts, speedup percentages, or benchmark numbers. Dynamic metrics come exclusively from verified snapshots or are omitted.
- [ ] **Copy-Pasteable Commands**: Installation and CLI commands match `package.json`, `README.md`, and `src/cli/help.ts`. No fake flags or unverified defaults.
- [ ] **Security & Redaction**: Examples contain zero real tokens, passwords, or private local paths; security caveats accurately reflect upstream `SECURITY.md` and `kit.endpoint()` behavior.
- [ ] **Bilingual Parity**: Both `zh-CN` and `en` counterparts updated in lockstep with matching glossary terms, slugs, and `sourceHash`.
- [ ] **Visual Honesty**: Screenshots come from real main-repo assets; any illustrative UI demo carries an explicit `Demo / Illustrative` badge.
- [ ] **Formatting & Links**: Proper H2–H4 hierarchy, labeled code fences, descriptive alt text, and zero broken links.

## 2. Forbidden Claims List

Reviewers MUST reject any copy containing:
- Marketing exaggerations without evidence (e.g., "100% lossless guaranteed", "zero bugs", "industry's #1", "supports every AI agent").
- Promises of future features not committed in an accepted upstream plan or contract.
- Unverified download totals (unless backed by an explicit, verified registry source and date stamp).
- Claims that default backups contain API keys (false — default backups exclude secrets).
- Claims that DSH plugins share DSH browser-session cookie auth blindly (must accurately reflect upstream `kit.endpoint()` boundary when discussing API security).

## 3. Release-Triggered Content Review

When `xiajiajun516/dsh-config-manager` publishes a new Release:
1. Automated sync updates `src/data/github.json` and `src/data/releases.json`.
2. Maintainer/Agent reviews release highlights for breaking changes, new CLI commands, new sync channels, or compatibility range updates (`engines.node`, `engines.dsh`).
3. Only update affected docs pages after confirming against the released tag — never auto-rewrite core product narratives blindly.
4. Bump `lastVerified` and `sourceHash` on reviewed paired docs pages.

## 4. Verification

- Phase 0: Manual review against this checklist during audit and drafting.
- Phase 5: Automated checks for forbidden placeholder tokens, broken links, frontmatter schema, and translation parity complement editorial review.
