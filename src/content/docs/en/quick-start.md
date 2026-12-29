---
title: "Quick Start"
description: "Install DSH Config Manager and run your first export, dry-run preview, and safe import in 3 minutes."
lang: "en"
section: "docs"
order: 30
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "README.md, package.json, src/cli/help.ts"
sourceHash: "v0.20.0"
---

This guide walks first-time users through installing DSH Config Manager and running a safe export and import without risking existing configuration.

## Prerequisites

- Node.js `^22.19.0 || >=24.0.0` (note: DSH `0.4.0-alpha.1` itself requires `^24.22.3 || >=26.13.1`).
- DeepSeek Harness (DSH) `>=0.1.0-rc.6 <0.5.0-0`.

## Step 1: Install the Plugin

### Option A: In DSH UI (Recommended)

Open the DSH left sidebar → **Plugins** → **Add plugin** → enter `dsh-config-manager`, then restart DSH.

### Option B: Via DSH CLI

```bash
dsh plugin --profile web add dsh-config-manager@latest
```

After restarting DSH, open **Settings → Backup & Migration**. You will see four top-level views: **Home**, **Artifact library**, **Sync**, and **Environment**.

## Step 2: Export on Machine A

1. Open **Home** and click **Export ZIP**.
2. Keep the recommended portable sections (drawn from 20 registered configuration sections).
3. To carry API keys or tokens, enable **Export secrets** — this automatically enables **scrypt + AES-256-GCM** encryption (passwords stay in memory only).
4. Save the SHA-256 checksummed `dsh-config-<date>-<id>.zip` bundle.

## Step 3: Preview and Import on Machine B

1. Open **Import** on the target machine and select the ZIP archive (unlock with your export password if encrypted).
2. Review the zero-write **Dry-Run Preview** and migration consult report, then apply batch path prefix mapping if migrating across OSes.
3. Resolve every conflict explicitly (**Keep current** or **Use backup**).
4. Apply the import: a pre-import safety snapshot is created automatically, with rollback on failure.
5. Restart DSH if plugins or MCP servers were installed or updated.

## Offline Rescue CLI (Optional)

If DSH cannot start, install the standalone CLI with zero `@deepseek-ai/*` runtime dependencies:

```bash
npm install -g dsh-config-manager@latest --omit=peer
dcm web
```

Available commands include `web`, `snapshots`, `verify`, `doctor`, `backup`, `import`, `restore`, `sessions`, `recover-stale-lock`, `reinstall`, and `help`.
