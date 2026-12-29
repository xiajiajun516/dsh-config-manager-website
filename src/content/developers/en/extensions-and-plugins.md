---
title: "Plugin Integration (dsh.dataDirs)"
description: "Integrate third-party DSH plugins via the dsh.dataDirs v3 protocol, online SQLite WAL snapshots, and dcm doctor validation."
lang: "en"
section: "developers"
order: 70
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "CHANGELOG.md, src/adapters/plugin-data.ts, src/cli/help.ts, https://github.com/xiajiajun516/dsh-data-dirs"
sourceHash: "v0.20.0"
---

DSH Config Manager does not invent a custom runtime JS plugin API. Third-party DSH plugins opt into backup and restore by declaring data directories using the standalone **`dsh.dataDirs`** protocol ([xiajiajun516/dsh-data-dirs ↗](https://github.com/xiajiajun516/dsh-data-dirs)).

## `dsh.dataDirs` v3 Highlights

Since `v0.18.1`, the protocol specification and JSON schemas live in `dsh-data-dirs` while this plugin acts as a reference consumer:

- **Relative paths only**: Plugin `package.json` declarations accept relative `path` values strictly.
- **Host-proxied custom setting paths (`v0.19.0`)**: Plugins declaring v3 allow the host to read custom data directory paths from the plugin's own settings namespace.
- **Online SQLite WAL snapshots (`v0.19.0`)**: Captures consistent snapshots of active WAL databases during export and cleans stale sidecar files on restore.
- **Symlink & junction safety (`v0.19.3`)**: Both host exports and offline `dcm backup` skip symlinks and Windows junctions with warnings.

## Validate Declarations Locally

Use the standalone CLI `doctor` subcommand to lint a plugin's `dsh.dataDirs` declaration read-only:

```bash
dcm doctor ./package.json --json
```

## User-Defined Custom Data (`customData`)

For extra files or folders from plugins without declarations, users can define rules in `$DSH_HOME/dsh-config-manager/custom-data.json` (absolute paths outside home remain supported here). Rules travel with the `self` section.
