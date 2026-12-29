---
title: "Export, Import & Encrypted Preview"
description: "Create SHA-256 checksummed Bundle v1 ZIP archives with opt-in scrypt + AES-256-GCM encryption, zero-write dry runs, and per-item conflict resolution."
lang: "en"
section: "features"
order: 20
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/core/exporter.ts, src/core/analyzer.ts, src/security/encryption.ts, src/adapters/plugin-data.ts, CHANGELOG.md"
sourceHash: "v0.20.0"
---

The export and import pipeline is built around read-only packaging, untrusted-archive defense, and preview-before-write execution so you can move configurations safely.

## Applicable Scenarios

- Creating a portable offline ZIP archive for safekeeping or machine transfers.
- Migrating API keys or tokens safely with password-based encryption instead of plaintext files.
- Inspecting compatibility, dead absolute paths, and conflicts before importing any archive.

## How to Use

### In DSH UI

1. **Export**: Open **Home** or **Artifact library** → **Export ZIP**. Adjust sections or individual units, add an optional filename/note, and toggle **Export secrets** to automatically enable encryption.
2. **Import**: Open **Import** → upload a ZIP archive (up to `256 MiB`) → enter the export password if the container is encrypted (DCA1) → review the zero-write **Dry-Run Preview** and migration consult → apply batch path prefix mapping and resolve conflicts (**Keep current** / **Use backup**) → apply.

### CLI Verification

```bash
dcm verify
dcm backup --dry-run
```

## Limitations

- **Upload and request body caps**: HTTP archive uploads cap at `256 MiB`; JSON import execution payloads cap at `4 MiB`.
- **Missing plugin dependencies**: When a target profile lacks a plugin declaring backed-up plugin data (`#264`), those items warn and skip writes without triggering rollback.
- **Unrecoverable passwords**: Encryption passwords stay in memory only and never touch disk; lost passwords cannot be recovered by design.
- **Local plugin tarball cap**: Local `link:` / `file:` plugins are packed via `npm pack` and skipped when exceeding `100 MB` or when `npm` is unavailable.

## Security & Precautions

- **Zero secrets by default**: Default exports record credential key names only — never API keys, tokens, or passwords.
- **Untrusted ZIP defense**: Defends against Zip Slip, path traversal, zip bombs, and `checksums.json` mismatches.
- **Encrypted credential accuracy (v0.20.0 `#265`)**: Distinguishes file-section secret redaction from embedded credential payloads, eliminating false empty-credential warnings while failing fast on credential read errors.
- **Custom data rules**: Declare extra paths in `$DSH_HOME/dsh-config-manager/custom-data.json` following `dsh.dataDirs`; rules prompt before creation on import without overwriting existing rules.

## Related Documentation

- [Import & Export Guide](/dsh-config-manager-website/en/docs/import-export-guide/)
- [Security & Credential Boundaries](/dsh-config-manager-website/en/docs/security-guide/)
