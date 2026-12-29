# Phase 1 — Main Project Audit (`xiajiajun516/dsh-config-manager`)

> **Audit Date**: `2026-12-29` · **Audit Mode**: Strictly Read-Only · **Baseline Tag**: `v0.20.0` (`package.json` version `0.20.0`, clean `main` branch)

## 1. Repository Metadata (Verified Live)

| Field | Verified Value | Source |
| --- | --- | --- |
| Repository | `https://github.com/xiajiajun516/dsh-config-manager` | `gh repo view`, `package.json` |
| Visibility & Branch | Public · default branch `main` | `gh repo view` |
| Latest Release | `DSH Config Manager v0.20.0` (`2026-12-29T14:56:12Z`) | `gh release list` |
| Recent Release Cadence | `v0.20.0` (12-29), `v0.19.3` (12-27), `v0.19.2` (12-27), `v0.19.1` (12-27), `v0.19.0` (12-27), `v0.18.1` (12-26), `v0.18.0` (12-25), `v0.17.0` (12-18), `v0.16.0` (12-15), `v0.15.0` (12-14) | `gh release list` |
| npm Package | `dsh-config-manager@0.20.0` (`dist-tags.latest`), modified `2026-12-29T15:00:31.265Z` | `npm view dsh-config-manager` |
| License | MIT | `gh repo view`, `package.json` |
| GitHub Stars / Forks | **469 stars / 31 forks** (snapshot captured `2026-12-29`) | `gh repo view` |
| Homepage URL | Empty (`""`) — opportunity to point to new official site after launch | `gh repo view` |
| Issues / Discussions | Both **enabled** | `gh repo view` |
| Security Advisories | Private advisory URL referenced in `SECURITY.md` & `README.md` | `SECURITY.md` |
| Discord Community | **None found** (`0` hits across `README*`, `docs/`, `.github/`) | Full repo text scan |

## 2. Package & Compatibility Contract (`package.json`)

- **Module format**: ESM (`"type": "module"`), main `./lib/index.js`, types `./lib/index.d.ts`.
- **CLI binaries**: `dsh-config-manager` and `dcm` → `./lib/cli/index.js`.
- **Exports**: `.`, `./core`, `./schema`, `./client`, `./package.json`, `./locale/*.json`.
- **Runtime `engines`**:
  - `node`: `^22.19.0 || >=24.0.0` (note: DSH `0.4.0-alpha.1` itself requires `^24.22.3 || >=26.13.1`, per `docs/contracts/compat-matrix.md` §3.6).
  - `dsh`: `>=0.1.0-rc.6 <0.5.0-0`.
- **Runtime dependencies (1)**: `js-yaml` (`^5.4.1`). Zero `@deepseek-ai/*` runtime dependencies for standalone CLI.
- **Optional `peerDependencies` (18)**: 16 `@deepseek-ai/*` packages (`>=0.1.0-rc.6 <0.5.0-0`) + `react` & `react-dom` (`^18.2.0`). All marked `optional: true` in `peerDependenciesMeta`.
- **DSH bundle manifest**:
  - `dsh.bundle.patch`: `./cordis.patch.yml`
  - `dsh.client.platform`: `"web"`
  - `dsh.client.inject`: `@deepseek-ai/dsh-client-connection`, `@deepseek-ai/dsh-client-ui-renderer`, `@deepseek-ai/dsh-client-ui-settings`
- **Published `files` whitelist**: `lib`, `!lib/**/*.map`, `src`, `locale`, `icon.svg`, `cordis.patch.yml`, `README.md`, `README.zh-CN.md`.

## 3. Source Code Structure & Verified File Counts

Scanned directly on `2026-12-29` (`.ts` + `.tsx` source files vs `*.test.ts` files):

| Module (`src/`) | Source Files | Test Files | Primary Responsibility |
| --- | ---: | ---: | --- |
| `src/sync/` | 188 | 246 | Sync engine, Git/WebDAV/S3/Gist transports, Sync 2.0 `objects/` & ledger, AutoSyncScheduler, GFS retention |
| `src/client/` | 253 | 127 | React 18 web settings UI (`.tsx`/`.ts`), CSS Modules, `run-store`, dialogs & views |
| `src/core/` | 131 | 126 | Decoupled engines: exporter, analyzer, importer, backup snapshots, restore + WAL, rollback points, model tools |
| `src/ui/` | 77 | 73 | Framework-agnostic view models, i18n, formatting, diffs (testable in Node) |
| `src/foreign/` | 75 | 47 | 30 foreign AI agent readers/converters → IR → standard bundle v1 ZIP |
| `src/utils/` | 42 | 35 | Paths, zip, hashing, atomic write, env lock, recursive walk, proxy, guards |
| `src/adapters/` | 39 | 30 | Config section adapters & `file-collection` / `plugin-data` infrastructure |
| `src/routes/` | 28 | 10 | `kit.endpoint()` fence + domain HTTP route groups (`/api/dsh-config-manager/*`) |
| `src/cli/` | 19 | 12 | Standalone `dcm` CLI (11 commands) + `web/` loopback-only offline rescue console |
| `src/market/` | 16 | 8 | Config marketplace index reader, GitHub repo picker/publisher, star cache, supply-chain checks |
| `src/host/` | 15 | 1 | Host-side service glue |
| `src/security/` | 11 | 6 | Secret scanner, redaction, ZIP security, integrity, scrypt + AES-256-GCM encryption |
| `src/schema/` | 10 | 4 | Domain types, manifest, `SECTION_REGISTRY` (**20 sections**), versions |
| `src/profiles/` | 8 | 6 | `$DSH_HOME/profiles/<name>` CRUD, launch/stop, heartbeat runtime |
| `src/migrations/` | 4 | 0 | Schema migration chain (v1 current) |
| `src/index.ts` + root tests | 1 | 2 | Cordis host plugin entrypoint (`config-manager`) |
| **Subtotal `src/`** | **919** *(`.ts`/`.tsx` non-test, incl. 3 `.d.ts`; + 22 `.css` = 941)* | **733** *(728 `*.test.ts` + 5 suffixed `*.test.ts`)* | `git ls-tree -r v0.20.0` exact count (`1,000` total non-test files in `src/`) |
| `tests/` (integration/conformance/e2e/visual) | — | **168** *(+ 45 non-test fixtures/helpers)* | Contract, parity, packaging, route, sync-v2, Playwright visual/e2e guards |
| `integrations/` | — | **5** *(`*.test.mjs`)* | Integration test scripts |
| **Total Test Files** | — | **906** *(901 TS under `src/`+`tests/` + 5 `integrations/`)* | **Test files ≠ test cases**: individual `test()`/`it()` cases run via sharded `scripts/run-tests.mjs` |

*(Note: Per-module row counts above reflect non-test `.ts`/`.tsx` module files; the `v0.20.0` git tree subtotal is `919` non-test `.ts`/`.tsx` files — 2 extra files correspond to non-module `.d.ts` ambient declaration files.)*

## 4. Build, Tooling & Quality Pipeline

- **TypeScript**: `tsc --noEmit` (source) + `tsc -p config/tsconfig.tests.json --noEmit` (tests).
- **Build**: `tsc -p config/tsconfig.build.json && tsdown` (bundles client UI + inline CSS Modules via `lightningcss` into self-contained `lib/client.js`).
- **Tests**: Zero-dependency `node --test` runner (`scripts/run-tests.mjs`), plus Playwright (`@playwright/test`) for visual/e2e checks.
- **Guardrails (`npm run check:all`)**:
  - `check:shape` (`scripts/repo-shape.mjs`)
  - `check:architecture` (`dependency-cruiser` + `knip` ratchet)
  - `check:docs` (`markdownlint-cli2`, doc paths, plans, skills, changelog, capability map, doc versions, AGENTS budget, design format, prose duplication, context audit)
  - `check:css` (structure, token, scale, layout-only, i18n hardcoded guards + CSS orphan check)
  - `check:layout` (`scripts/check-layout.mjs --fail`)
  - `typecheck`

## 5. GitHub Actions Workflows & Community Infrastructure

### Workflows (`.github/workflows/`)
1. `ci.yml` — Runs on PRs to `main`, pushes to `main`, and `workflow_dispatch`. Minimal `permissions: contents: read`. Uses shared composite action `.github/actions/verify`. 3-OS matrix (`ubuntu-latest`, `windows-latest`, and `macos-latest` with `experimental: true`). Includes branch name guard on PRs.
2. `publish.yml` — Triggered on `v*` tag push or `workflow_dispatch`. Runs shared verify ladder, Tag guard (strict semver match vs `package.json`), Release notes guard (CHANGELOG bilingual section + template dry-run), **npm Trusted Publishing (OIDC)** (`id-token: write`), and creates GitHub Release with `dist/*.tgz` and rendered bilingual notes.
3. `issue-labeler.yml` — Automatic issue labeling.
4. `issue-triage.yml` — Issue triage automation.
5. `star-history.yml` — Regenerates `assets/star-history-{dark,light}.svg`.
6. `contributors.yml` — Regenerates `assets/contributors-{dark,light}.svg`.

### Issue Templates (`.github/ISSUE_TEMPLATE/`)
- `bug_report.yml` (ZH) & `bug_report.en.yml` (EN)
- `feature_request.yml` (ZH) & `feature_request.en.yml` (EN)
- `ui_bug.yml` (ZH) & `ui_bug.en.yml` (EN)
- `config.yml`

## 6. Verified Visual Assets (`assets/` & `icon.svg`)

- Brand icon: `icon.svg` (dual overlapping rounded-square snapshot mark with emerald/blue gradients).
- **8 Real UI Screenshots (bilingual EN/ZH)**:
  - `screenshot-overview-{en,zh}.png` (Home / Overview)
  - `screenshot-backups-{en,zh}.png` (Artifact library)
  - `screenshot-sync-{en,zh}.png` (Sync — 4 channel cards)
  - `screenshot-profiles-{en,zh}.png` (Environment · Maintenance & Diagnostics)
- **16 Bilingual Light/Dark SVG Diagrams**:
  - `migration-flow-{en,zh}-{dark,light}.svg`
  - `how-it-works-{en,zh}-{dark,light}.svg`
  - `quick-start-{en,zh}-{dark,light}.svg`
  - `import-preview-{en,zh}-{dark,light}.svg`
- **Community Charts**: `star-history-{dark,light}.svg`, `contributors-{dark,light}.svg`.
- `assets/screenshots.json` lists the 4 English PNGs for `awesome-dsh-plugin`.

## 7. Key Audit Takeaways for the Website

1. The project is mature and actively maintained (`v0.20.0`, 906 test files across `src/`+`tests/`+`integrations/`, 3-OS CI, OIDC publishing).
2. Website should highlight **real verified differentiators**: 20 config sections, 4 sync channels (with Sync 2.0 + Git multi-host presets in v0.20.0), 30 foreign AI agent imports, 11 CLI commands (including `doctor`), 9 Agent model tools, zero-secret default + scrypt/AES-256-GCM optional encryption, and per-turn conversation rewind.
3. Community Hub should link strictly to verified GitHub channels (Repo, Issues with bilingual templates, Discussions, Security Advisories) — **do not** include a Discord link.
