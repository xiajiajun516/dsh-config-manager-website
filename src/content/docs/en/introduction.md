---
title: "Introduction"
description: "Learn what DSH Config Manager is, its safety model, four top-level pages, and 20 configuration sections."
lang: "en"
section: "docs"
order: 10
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "README.md, audit/project-audit.md, src/schema/section-registry.ts"
sourceHash: "v0.20.0"
---

DSH Config Manager is a backup, restore, migration, and sync plugin for DeepSeek Harness (DSH), paired with a standalone offline rescue CLI.

## What Problem It Solves

Moving `$DSH_HOME` manually across machines or upgrading plugins risks missing files, breaking OS-specific absolute paths, leaking API keys, or overwriting working configs. DSH Config Manager turns every change into a predictable pipeline:

```text
Analyze → Preview → Backup Snapshot → Apply → Validate → Rollback
```

## Core Safety Principles

- **Zero secrets by default**: API keys, tokens, and passwords record key names only in default exports and never enter logs.
- **No silent overwrites**: Every import starts with a zero-write dry run and explicit per-item or bulk conflict resolution.
- **20 registered sections**: Managed centrally in `src/schema/section-registry.ts`, covering settings, UI preferences, providers, plugins, MCP, prompts, skills, agent presets, instructions, workspaces, plugin data, and custom data.
- **Independent offline rescue**: The `dsh-config-manager` (`dcm`) CLI has zero `@deepseek-ai/*` runtime dependencies and keeps working even when DSH cannot start.

## Interface Overview

After restarting DSH, open **Settings → Backup & Migration** to access four top-level views:

1. **Home**: Status strip, quick backup, export ZIP, import, import from another agent, and recent activity.
2. **Artifact library**: Local snapshots, exported archives, and marketplace configs (with footer buttons to browse or publish).
3. **Sync**: Four channel cards (Git, WebDAV, S3-compatible, GitHub Gist), conflict workbench, and undo ledger.
4. **Environment**: **Health** (diagnostics, rewind ledger, rescue mode), **Profiles**, and **Space** (usage & deletion).

## Next Steps

- [Installation](/dsh-config-manager-website/en/docs/installation/)
- [Quick Start](/dsh-config-manager-website/en/docs/quick-start/)
