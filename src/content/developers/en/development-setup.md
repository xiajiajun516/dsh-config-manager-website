---
title: "Development Setup"
description: "Set up Node.js 22/24, install dependencies with --legacy-peer-deps, build host and client bundles, and run tests locally."
lang: "en"
section: "developers"
order: 30
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "DEVELOPERS.md, docs/overview.md, package.json"
sourceHash: "v0.20.0"
---

Verified commands to clone, build, and test the main repository `xiajiajun516/dsh-config-manager`.

## Clone & Install

```bash
git clone https://github.com/xiajiajun516/dsh-config-manager.git
cd dsh-config-manager
npm install --legacy-peer-deps
```

> `--legacy-peer-deps` is required because several `@deepseek-ai/*` packages are declared strictly as optional `peerDependencies` and are not all resolved from public registries.

## Build, Test & Gate Commands

```bash
npm run typecheck         # Type-check src/**
npm run typecheck:tests   # Type-check tests/**
npm run build             # tsc (host lib/) + tsdown (self-contained lib/client.js with inline CSS)
npm run bundle            # Rebuild client bundle only
npm run watch             # Watch mode for client bundle
npm test                  # Run full node --test suite
npm run smoke             # Core smoke test (src/core/smoke.test.ts)
npm run check:all         # Repo shape, architecture, docs, CSS, layout & typecheck gates
```

## Windows Local Notes

- **`npm run build`**: Pointing `TEMP`/`TMP` to `.tmp/buildtmp` inside the workspace avoids occasional `Access is denied` errors during dts emission.
- **`npm test`**: Always use the **system `TEMP`** directory (do not reuse `.tmp/buildtmp`), because test probe slugs conflict with hyphens in the repo directory name.
- **No hot reload**: After editing `src/client/`, rebuild (`npm run build`) and restart DSH to observe changes.
