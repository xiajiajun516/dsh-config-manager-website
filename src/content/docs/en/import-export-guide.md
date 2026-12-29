---
title: "Import & Export Guide"
description: "Understand Bundle v1 archives, opt-in scrypt + AES-256-GCM encryption (DCA1), customData rules, and conflict resolution."
lang: "en"
section: "docs"
order: 70
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/core/analyzer.ts, src/security/encryption.ts, docs/contracts/bundle-format-v1.md, CHANGELOG.md"
sourceHash: "v0.20.0"
---

Exported archives follow the standard Bundle v1 format (ZIP + `manifest.json` + `checksums.json`) for portable storage and cross-machine transfers.

## Encrypted Archives (DCA1 Container)

- Enabling **Export secrets** automatically activates **scrypt + AES-256-GCM** encryption with random per-export salt and IV.
- Export passwords remain **in memory only** — never written to disk or logs.
- Encrypted archives must be unlocked in the import wizard before analysis (decrypted to a temporary `0600` ZIP and deleted after use).
- **Important**: Lost encryption passwords cannot be recovered by design.

## Custom Data Rules (`customData`)

To include extra files or directories outside default DSH locations, declare rules in `$DSH_HOME/dsh-config-manager/custom-data.json` following the `dsh.dataDirs` protocol:

- Rules travel with the `self` section.
- On import, you are prompted before creating missing rules, and existing rules are never overwritten.

## Conflicts & Missing Plugin Warnings

During the zero-write **Dry-Run Preview**:

- Resolve conflicts individually or in bulk (**Keep current** / **Use backup**).
- If the target profile has not installed a plugin referenced by `pluginData` / `pluginAssets` (v0.20.0 `#264`), those items emit dependency warnings and skip writes instead of failing generically or triggering rollback.
- Execution errors automatically trigger reverse compensation rollback.

## Size & Security Limits

| Limit | Value / Behavior |
| --- | --- |
| ZIP upload cap | `256 MiB` (HTTP 413 beyond limit) |
| Import execute JSON body cap | `4 MiB` |
| Own-bundle JSON entry cap | `512 MiB` (depth guard `64`) |
| Local `link:` / `file:` plugin packing | `100 MB` (skipped or falls back if exceeded / no `npm`) |
