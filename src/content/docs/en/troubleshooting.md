---
title: "Troubleshooting"
description: "Resolve common issues covering restarts, encrypted archives, desktop profiles, sync skips, stale locks, session formats, and log levels."
lang: "en"
section: "docs"
order: 120
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "docs/known-issues/known-limits.md, audit/technical-findings.md, CHANGELOG.md"
sourceHash: "v0.20.0"
---

Every issue below is verified from real reports and upstream `known-limits.md`.

## Imported Plugins or MCP Servers Do Not Appear

Running DSH hosts do not hot-reload plugin directory changes. **Restart DSH completely** after importing plugins or MCP settings.

## Encrypted Backup Rejected or Prompts for Password

DCA1 encrypted containers must be unlocked with the export password before entering analysis or preview. Passwords are memory-only and unrecoverable if lost.

## Cannot Launch, Rename, or Delete the `desktop` Profile

`desktop` is reserved exclusively by the Electron app and returns `managedProfile` on mutation or launch attempts. Create a separate profile (e.g., `work` or `lab`) for isolated instances.

## Sync Skipped or Reports `blocked` / `all-conflicted` / `all-unlanded`

- **`blocked`**: The remote moved ahead. Merge/pull first rather than overwriting blindly.
- **`all-conflicted`**: Unresolved conflicts remain. Resolve them in the **conflict workbench** before pushing.
- **`all-unlanded`**: A prior merge did not finish landing cleanly. Re-merge until clean before pushing again.

## Non-GitHub Git Host Pops System Credential Manager

Fixed in **`v0.20.0` (`#261`)**: all git subprocesses disable interactive prompts and GCM dialogs, and Bitbucket (`x-token-auth`) / CNB (`cnb`) presets apply their required HTTP Basic Auth usernames automatically. Upgrade to `v0.20.0` or newer.

## Stale Environment Lock After Force-Killed DSH

Reclaim the lock safely with the standalone CLI (only succeeds when the holder process is confirmed dead):

```bash
dcm recover-stale-lock
```

## Migrated Chat History Missing on Target Machine

Verify DSH versions on both machines. Session log formats are unidirectionally compatible — older DSH builds silently skip newer formats. Upgrade the target DSH first.

## Quiet Console Logs After `dsh web`

The default log level is `warn`. Set `DSH_CONFIG_MANAGER_LOG_LEVEL=info` before starting DSH for verbose diagnostics:

```bash
DSH_CONFIG_MANAGER_LOG_LEVEL=info dsh web
```
