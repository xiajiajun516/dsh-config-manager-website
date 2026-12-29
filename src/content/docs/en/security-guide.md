---
title: "Security & Credential Boundaries"
description: "Understand zero-secret defaults, untrusted ZIP defense, redaction, encryption exceptions, kit.endpoint() auth boundaries, and vulnerability reporting."
lang: "en"
section: "docs"
order: 110
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "SECURITY.md, src/security/, src/routes/kit.ts, docs/known-issues/known-limits.md"
sourceHash: "v0.20.0"
---

DSH Config Manager enforces strict security invariants to protect credentials and local configurations.

## Six Core Security Invariants

1. **Zero secrets by default**: Default exports, scheduled backups, and auto-sync never write API keys, tokens, or passwords.
2. **Non-readable credential slots**: Credential values are never read back from DSH slots.
3. **Full redaction**: Logs and UI error strings pass through `redact()` before output.
4. **Untrusted ZIP defense**: Protects against Zip Slip, path traversal, zip bombs, and SHA-256 mismatches.
5. **Memory-only export passwords**: Opt-in scrypt + AES-256-GCM archive passwords never touch disk or logs; temporary decrypted ZIPs are deleted after use.
6. **Single persisted exception**: When encryption is enabled on a sync channel, the sync password is stored in a dedicated DSH credential slot for reuse (cleared when unchecked or deleted) and is never sent to sync remotes or browsers.

## Real HTTP API Auth Boundary (`kit.endpoint()`)

All `/api/dsh-config-manager/*` routes pass through `src/routes/kit.ts`:

- **Loopback (`127.0.0.1` / `::1`)**: Allowed directly (local non-browser processes on the same host can reach exact routes without DSH cookie auth).
- **Non-loopback / LAN / tunnel**: Delegates Host, Origin, and session cookie checks to DSH `connection.admit` (0.3.0+) or legacy `requestRejection`, failing closed to loopback-only if unavailable.
- **Recommended remote access**: Use SSH port forwarding rather than exposing the port publicly:

```bash
ssh -L 3080:127.0.0.1:3080 you@server
```

## Reporting a Vulnerability

Please do **not** post vulnerability details or PoCs in public issues. Use GitHub's private advisory flow:

[Open private security advisory ↗](https://github.com/xiajiajun516/dsh-config-manager/security/advisories/new)

Upstream disclosure timeline: initial triage within 3 business days; fixes typically ship within 14 days (latest published release only).
