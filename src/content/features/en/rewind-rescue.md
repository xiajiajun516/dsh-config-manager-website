---
title: "Conversation Rewind & Offline Rescue"
description: "Per-turn rollback points (↺ branch plus optional workspace file revert), SAFE MODE protection, and 11 standalone offline CLI commands."
lang: "en"
section: "features"
order: 50
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/core/rollback-point.ts, src/core/recovery-orchestrator.ts, src/cli/help.ts, src/cli/web/server.ts"
sourceHash: "v0.20.0"
---

When a conversation edits workspace files unexpectedly or the DSH host fails to start, conversation rewind and the offline rescue CLI provide two independent recovery paths.

## Applicable Scenarios

- Reverting unwanted workspace changes from an earlier turn by branching a clean conversation.
- Recovering from interrupted mutations, SAFE MODE, or stale locks left by force-killed processes.
- Inspecting snapshots, diagnosing sessions, or reinstalling DSH when the web UI cannot launch.

## How to Use

### Conversation Rewind (`↺` / `/rollback`)

- Points are captured at **`turn/start`** (before the turn modifies files) and honor `.dsh-rollback-ignore`.
- Click **↺ rewind** on any user message or run `/rollback <id>`, review the per-file diff preview, and confirm.
- Because a running DSH host does not reload session logs from disk, rewind **forks a new branch and archives the original conversation** instead of truncating logs in place.
- View the ledger at **Environment → Health → Workspace + session rollback**.

### Offline Rescue CLI & Console (11 Commands)

```bash
dcm web                      # Launch loopback-only (127.0.0.1) rescue console
dcm snapshots                # List local pre-import safety snapshots
dcm restore --dry-run        # Preview snapshot restore offline
dcm verify                   # Check backup ZIP integrity
dcm doctor                   # Read-only check of dsh.dataDirs declarations
dcm sessions doctor          # Inspect session directory health
dcm recover-stale-lock       # Reclaim a stale lock from a dead process
```

See the full 11-command reference in [Offline Rescue CLI & Console](/dsh-config-manager-website/en/docs/offline-cli-guide/).

## Limitations

- **Default cap**: Each rewind point caps at `20,000` files / `512 MiB` and never reverts files while a turn is actively running.
- **No CLI rollback subcommand**: Rewind points are managed via GUI/HTTP and `/rollback` inside chat, not via `dcm`.
- **Write gates**: CLI and rescue-console mutations enforce `SAFE MODE → environment lock → DSH stopped` with no `--force` bypass.

## Security & Precautions

- `dcm web` binds strictly to `127.0.0.1`, exchanges a one-time URL token for an `HttpOnly; SameSite=Strict` cookie, and serves `CSP default-src none`.
- Clearing SAFE MODE is allowed only when `resolveSafeMode()` confirms zero unresolved incidents.

## Related Documentation

- [Offline Rescue CLI & Console](/dsh-config-manager-website/en/docs/offline-cli-guide/)
- [Restore & Rollback Guide](/dsh-config-manager-website/en/docs/restore-guide/)
