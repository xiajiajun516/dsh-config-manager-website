---
title: "Installation"
description: "Install DSH Config Manager via the DSH UI, DSH CLI, or standalone global rescue CLI and verify version compatibility."
lang: "en"
section: "docs"
order: 20
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "README.md, package.json, docs/contracts/compat-matrix.md"
sourceHash: "v0.20.0"
---

Choose the installation method matching your environment. The plugin runs inside DSH, while the rescue CLI installs standalone with zero host dependencies.

## Prerequisites

| Requirement | Supported Range | Notes |
| --- | --- | --- |
| **DeepSeek Harness (DSH)** | `>=0.1.0-rc.6 <0.5.0-0` | Verified through `0.4.0-alpha.1` load, host routes, and client bundle |
| **Node.js** | `^22.19.0 \|\| >=24.0.0` | DSH `0.4.0-alpha.1` itself requires `^24.22.3 \|\| >=26.13.1` |

## Option A: In DSH UI (Recommended)

1. Open DSH and click **Plugins** in the left sidebar.
2. Click **Add plugin** and enter `dsh-config-manager`.
3. **Restart DSH** once installation finishes.

## Option B: Via DSH CLI

```bash
dsh plugin --profile web add dsh-config-manager@latest
```

**Restart DSH** after installation, then open **Settings → Backup & Migration**.

## Option C: Standalone Offline Rescue CLI

Install globally for `dcm web`, `dcm snapshots`, `dcm verify`, `dcm doctor`, and offline recovery when DSH cannot start:

```bash
npm install -g dsh-config-manager@latest --omit=peer
```

Verify installation:

```bash
dcm help
```

> The standalone CLI has zero `@deepseek-ai/*` runtime dependencies and ships only `js-yaml`.

## Upgrading & Restart Notes

- Always restart DSH after upgrading; a running host does not hot-reload plugin directories.
- The `desktop` profile is managed exclusively by the Electron application; manage updates through the desktop plugin UI.
