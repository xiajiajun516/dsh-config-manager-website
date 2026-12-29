---
title: "Contribution Guide"
description: "Contribute code, docs, tests, bilingual issues, and changelog entries following repository PR and CI conventions."
lang: "en"
section: "developers"
order: 40
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "docs/contributing/pr-workflow.md, CHANGELOG.md, .github/workflows/ci.yml"
sourceHash: "v0.20.0"
---

Contributions in code, tests, documentation, bug reports, and feature proposals are welcome.

## Issues & Discussions

- **Questions & ideas**: Post in [GitHub Discussions ↗](https://github.com/xiajiajun516/dsh-config-manager/discussions).
- **Bugs, UI issues & proposals**: Use the bilingual issue templates (`bug_report`, `ui_bug`, `feature_request`).
- **Security vulnerabilities**: Always use [Private Security Advisories ↗](https://github.com/xiajiajun516/dsh-config-manager/security/advisories/new) — never post PoCs or credentials publicly.

## Pull Request Workflow

1. Create a branch from `main` matching the repository's branch-name guard (`scripts/check-branch-name.mjs`).
2. Keep diffs tightly scoped — avoid unrelated refactors.
3. Add `node --test` unit tests covering business rules, state transitions, and edge cases.
4. For user-visible changes, add a concise bilingual line under `## [Unreleased]` in `CHANGELOG.md`.
5. Run local checks before opening a PR:

```bash
npm run check:all
npm test
npm run build
```

6. If you touched `src/client/`, also verify the client bundle stays self-contained:

```bash
node --test src/client/bundle-selfcontained.test.ts
```

## CI Gate Overview

`.github/workflows/ci.yml` executes the shared verification ladder (`.github/actions/verify`) across `ubuntu-latest`, `windows-latest`, and `macos-latest` (experimental observation).
