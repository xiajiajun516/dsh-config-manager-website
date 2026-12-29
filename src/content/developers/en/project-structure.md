---
title: "Project Structure"
description: "Verified module layout, responsibilities, and source/test file counts for xiajiajun516/dsh-config-manager@v0.20.0 (2026-12-29)."
lang: "en"
section: "developers"
order: 20
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "audit/project-audit.md, docs/architecture/core.md"
sourceHash: "v0.20.0"
---

Counts below were measured directly against `xiajiajun516/dsh-config-manager@v0.20.0` on `2026-12-29` (`git ls-tree -r v0.20.0`), distinguishing **source files**, **test files**, and **test cases**.

## Source & Test Inventory

| Module | Source Files | Test Files | Responsibility |
| --- | ---: | ---: | --- |
| `src/sync/` | 188 | 246 | Sync engine, 4 transports, Sync 2.0 `objects/` & ledger, auto-sync & GFS retention |
| `src/client/` | 253 | 127 | React 18 settings UI shell, CSS Modules, `run-store`, dialogs & views |
| `src/core/` | 131 | 126 | Core engines (export, analyze, import, snapshot, WAL restore, rewind, 9 model tools) |
| `src/ui/` | 77 | 73 | Framework-agnostic pure view models, i18n & diffs (testable in Node) |
| `src/foreign/` | 75 | 47 | 30 foreign AI agent readers & IR conversion pipeline |
| `src/utils/` | 42 | 35 | Paths, ZIP, hashing, atomic write, env lock, proxy & guards |
| `src/adapters/` | 39 | 30 | Config section adapters & `file-collection` / `plugin-data` helpers |
| `src/routes/` | 28 | 10 | `kit.endpoint()` fence & domain HTTP route groups |
| `src/cli/` | 19 | 12 | Standalone `dcm` CLI (11 commands) & `web/` offline rescue console |
| `src/market/` | 16 | 8 | Marketplace reader, private repo picker & publishing flow |
| `src/host/` | 15 | 1 | Host-side service glue |
| `src/security/` | 11 | 6 | Secret scanner, redaction, ZIP security, integrity & encryption |
| `src/schema/` | 10 | 4 | Domain types, manifest & `SECTION_REGISTRY` (**20 sections**) |
| `src/profiles/` | 8 | 6 | `$DSH_HOME/profiles/<name>` CRUD & instance launcher |
| `src/migrations/` | 4 | 0 | Schema migration chain (v1 current) |
| `src/index.ts` + root tests | 1 | 2 | Cordis host plugin entrypoint (`config-manager`) |
| `tests/` (integration/E2E) | — | 168 *(+ 45 fixtures/helpers)* | Packaging contracts, route parity, Sync 2.0, Playwright visual & regression |
| `integrations/` | — | 5 *(`*.test.mjs`)* | External integration test scripts |
| **Total (`v0.20.0` tree)** | **919** *(`.ts`/`.tsx` incl. 3 `.d.ts`; + 22 `.css`)* | **906** *(901 TS + 5 `.mjs`)* | Test files ≠ test cases; executed via sharded `node --test` |

*(Per-module `src/` rows total 917 `.ts`/`.tsx` module files; the remaining files up to 919 are ambient `.d.ts` declaration files. Individual `test()`/`it()` test cases inside the 906 test files are intentionally not hardcoded.)*

## Layering Invariants

- `src/client/` must never import `node:*` built-ins or call raw `fetch`; shared constants live in zero-dependency `src/utils/shared-constants.ts`.
- `src/core/` stays decoupled from React and `node:http` via `ConfigAdapter` / `HostContext`.
- `src/migrations/` must never import from `src/core/`.
