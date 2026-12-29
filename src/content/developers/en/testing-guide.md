---
title: "Testing & Quality Gates"
description: "Overview of the 906 test files (901 TS + 5 integrations), type checks, check:all gate ladder, and 3-OS CI matrix in the main repository."
lang: "en"
section: "developers"
order: 80
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "package.json, .github/workflows/ci.yml, audit/project-audit.md"
sourceHash: "v0.20.0"
---

Verified against `xiajiajun516/dsh-config-manager@v0.20.0` (`git ls-tree -r v0.20.0`, `2026-12-29`): the repository contains **919 non-test `.ts`/`.tsx` source files** (including 3 `.d.ts`, plus 22 `.css` files) and **906 test files** (`733` under `src/` + `168` under `tests/` = `901` TypeScript test files, plus `5` `*.test.mjs` files under `integrations/`).

> **Taxonomy note**: These numbers count **files**, not **test cases**. Individual `test()` / `it()` cases live inside those 906 files and are executed via Node's built-in zero-dependency `node --test` runner (`scripts/run-tests.mjs`).

## Test Commands

```bash
npm test                  # Full suite (use system TEMP on Windows)
npm run smoke             # Core engine smoke test (src/core/smoke.test.ts)
npm run typecheck         # Type-check src/**
npm run typecheck:tests   # Type-check tests/** (config/tsconfig.tests.json)
```

## Full Gate Ladder (`npm run check:all`)

| Gate | Tool / Scope |
| --- | --- |
| `check:shape` | Repository layout guard (`scripts/repo-shape.mjs`) |
| `check:architecture` | `dependency-cruiser` layering + `knip` unused-code ratchet |
| `check:docs` | `markdownlint-cli2`, paths, plans, skills, changelog, capability map, versions, AGENTS budget, prose duplication |
| `check:css` | CSS structure, tokens, scale, layout-only pages, i18n hardcoded strings & orphan CSS |
| `check:layout` | Static layout guard (`scripts/check-layout.mjs --fail`) |
| `typecheck` | `tsc --noEmit` |

After modifying `src/client/`, rebuild with `npm run build` and run `node --test src/client/bundle-selfcontained.test.ts` to confirm the client bundle stays self-contained.

## Three-OS CI Matrix

`.github/workflows/ci.yml` (`permissions: contents: read`) executes the shared composite action `.github/actions/verify` across `ubuntu-latest`, `windows-latest`, and `macos-latest` (currently `experimental: true` observation).
