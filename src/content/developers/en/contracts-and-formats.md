---
title: "Contracts & Formats"
description: "Summary of Bundle v1, Sync v1/v2, disk deletion contracts, DSH compatibility (>=0.1.0-rc.6 <0.5.0-0), and all 20 config sections."
lang: "en"
section: "developers"
order: 50
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "docs/contracts/, src/schema/section-registry.ts, package.json"
sourceHash: "v0.20.0"
---

Authoritative wire formats and storage schemas live in `docs/contracts/` and `src/schema/` of the main repository.

## Compatibility Range (`package.json`)

- **`engines.dsh`**: `>=0.1.0-rc.6 <0.5.0-0` (16 optional `@deepseek-ai/*` peers + `react`/`react-dom` = **18** total peer entries).
- **`engines.node`**: `^22.19.0 || >=24.0.0` (DSH `0.4.0-alpha.1` itself requires `^24.22.3 || >=26.13.1`).
- **Actual runtime `@deepseek-ai/*` imports (4)**: `dsh-settings`, `dsh-credentials`, `dsh-home-paths`, `dsh-tools`. All other peer packages are type-only at compile time.

## Upstream Contract Index

- `docs/contracts/bundle-format-v1.md` & `bundle-manifest.schema.json`: Portable ZIP manifest and checksum contract.
- `docs/contracts/sync-channel-v1.md` & `sync-v2-api-v1.md`: Sync namespaces, tombstone watermarks, and v2 API contract.
- `docs/contracts/disk-delete-api-v1.md`: 14-zone allowlist and `planId` preview/apply deletion contract.
- `docs/contracts/compat-matrix.md`: Upgrade risk matrix (R1–R15) and major bump criteria (M1–M8).

## All 20 Registered Configuration Sections (`src/schema/section-registry.ts`)

| Order | Section ID | Portability | Sync Opt-In | Risk | Default Export |
| ---: | --- | --- | --- | --- | --- |
| 1 | `settings` | `portable` | `off` | `low` | Yes |
| 2 | `ui` | `portable` | `off` | `low` | Yes |
| 3 | `providers` | `portable` | `off` | `low` | Yes |
| 4 | `plugins` | `portable` | `off` | `medium` | Yes |
| 5 | `mcp` | `platformSpecific` | `auto` | `medium` | Yes |
| 6 | `prompts` | `portable` | `off` | `low` | Yes |
| 7 | `skills` | `portable` | `off` | `low` | Yes |
| 8 | `agentPresets` | `portable` | `off` | `low` | Yes |
| 9 | `agentInstructions` | `portable` | `off` | `low` | Yes |
| 10 | `workspaces` | `platformSpecific` | `manual` | `medium` | Yes |
| 11 | `pluginFiles` | `deviceSpecific` | `off` | `high` | No |
| 12 | `credentialsStatus` | `deviceSpecific` | `off` | `high` | Yes |
| 13 | `secrets` | `deviceSpecific` | `off` | `high` | No |
| 14 | `sessions` | `deviceSpecific` | `manual` | `high` | No |
| 15 | `self` | `portable` | `off` | `low` | Yes |
| 16 | `pluginData` | `deviceSpecific` | `manual` | `high` | No |
| 17 | `pluginAssets` | `deviceSpecific` | `manual` | `high` | No |
| 18 | `attachments` | `deviceSpecific` | `off` | `high` | No |
| 19 | `sharedAgents` | `platformSpecific` | `auto` | `low` | No |
| 20 | `customData` | `deviceSpecific` | `manual` | `high` | No |
