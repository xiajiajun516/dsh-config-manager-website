---
title: "Architecture Overview"
description: "Explore the dual-surface host/client architecture, dependency boundaries, route fences, and 9 Agent model tools."
lang: "en"
section: "developers"
order: 10
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "docs/architecture/core.md, src/core/model-tools.ts, src/routes/kit.ts"
sourceHash: "v0.20.0"
---

DSH Config Manager ships as a single npm package with two plugin runtime surfaces (Host + Web Client) plus a standalone offline rescue CLI. Core engines and security invariants are decoupled from React and HTTP shells.

## Runtime Surfaces

| Surface | Entrypoint | Responsibility |
| --- | --- | --- |
| **Host (Plugin Server)** | `src/index.ts` | Registers Cordis plugin `config-manager`, wires services, routes, and schedulers; requires `settings` / `credentials` and lazily reads optional services via `ctx.get()`. |
| **Client (Web UI)** | `src/client/index.ts` | Mounts the `settings.section` panel and locale dictionaries, calling `/api/dsh-config-manager/*` over HTTP. |
| **Offline CLI (Rescue)** | `src/cli/index.ts` | Provides 11 standalone `dcm` / `dsh-config-manager` commands and a `127.0.0.1` rescue console with zero `@deepseek-ai/*` runtime dependencies. |

## Layered Dependency Direction

```text
client/ ──► ui/, core/, schema/          (React shell; no node: or raw fetch)
ui/     ──► core/, utils/, security/     (Pure functions testable in Node)
routes/ ──► core/, adapters/, sync/      (Thin route handlers via kit.endpoint())
adapters/► core/, security/, utils/      (Section read/write adapters)
core/   ──► schema/, utils/, security/   (Engines decoupled from React/HTTP)
```

These boundaries are continuously enforced upstream by `config/dependency-cruiser.cjs`.

## Route Security Boundary (`kit.endpoint()`)

Every plugin HTTP route is registered through `src/routes/kit.ts`, which applies an origin/trust fence, HTTP method allowlist, and structured JSON error handling:

- Loopback requests (`127.0.0.1` / `::1`) pass directly; non-loopback origins delegate to DSH `connection.admit` (0.3+) or legacy `requestRejection`, failing closed to loopback-only when unavailable.
- For remote servers, prefer SSH port forwarding (`ssh -L 3080:127.0.0.1:3080 you@server`) instead of exposing ports directly.

## Agent Model Tools (9 Verified)

`src/core/model-tools.ts` actually registers **9** model tools inside DSH sessions (upstream README still carries an outdated "5" reference):

- `config_backup`, `config_list_snapshots`, `config_restore`
- `config_sync_push`, `config_sync_pull`, `config_sync_preview`, `config_sync_apply`
- `config_import_plan`, `config_import_apply`

All mutating tools enforce three-step confirmation (preview returns `planId` → execute passes `planId` → recomputed inside mutation lock), forbid `includeSecrets: true`, and permanently exclude the `sessions` section.
