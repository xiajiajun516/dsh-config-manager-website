---
title: "Cross-OS Migration & 30 AI Agent Imports"
description: "Migrate seamlessly across Windows, macOS, and Linux with path prefix mapping and import configs plus chat history from 30 AI agents."
lang: "en"
section: "features"
order: 30
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/foreign/registry.ts, src/foreign/truth-table.ts, src/cli/import-source.ts, CHANGELOG.md"
sourceHash: "v0.20.0"
---

Whether moving DSH between different operating systems or switching from another AI coding assistant, migrations translate into a standard Bundle v1 ZIP and reuse the same safe preview-and-snapshot pipeline.

## Applicable Scenarios

- Moving between Windows, macOS, and Linux with automatic home rebasing and batch prefix replacement.
- Bringing existing prompts, skills, MCP settings, and chat history into DSH from another AI tool.
- Consolidating sessions and settings from a second DSH home (`dsh` / `dsh4`).

## All 30 Verified Foreign Sources

`src/foreign/registry.ts` freezes **30** source IDs (29 migrate chat history and workspaces; Copilot migrates configuration only):

`claude-code`, `hermes`, `cursor`, `codex`, `copilot`, `antigravity`, `gemini`, `reasonix`, `opencode`, `mimocode`, `zcode`, `grokbuild`, `openclaw`, `pi`, `kimi`, `kilocode`, `qoder`, `chatgpt`, `workbuddy`, `qwen`, `continue`, `cline`, `goose`, `dsh4`, `zed`, `crush`, `teleagent`, `trae`, `vibe`, `dsh`.

## How to Use

### In DSH UI

Click **Import from another agent** in the **Home** toolbar (or press `⌘K`), pick a detected source to generate a standard bundle, and continue through the regular preview, path mapping, and conflict resolution wizard.

### Via CLI

```bash
dcm import --from claude-code --dry-run
dcm import --from cursor --out ./cursor-bundle.zip
```

## Limitations

- **Unidirectional session format compatibility**: Newer DSH builds read older session logs, while older builds silently skip newer formats. Upgrade the target DSH before migrating.
- **IR content boundaries**: Reasoning blocks and compression checkpoints from certain tools are not yet carried in the intermediate representation (`F-01` / `F-02` upstream) and are counted under `unsupported-session-record`.
- **Orphaned workspace handling (v0.20.0 `#260`)**: On DSH `0.4.0+`, workspaces missing resolvable directory paths warn and skip instead of aborting the whole backup.

## Security & Precautions

- **Strictly read-only source scanning**: Source agent directories and logs are never modified.
- **Zero secret values read**: Secret values in MCP `env`/`headers`, `settings.env`, and URL userinfo are stripped automatically, leaving only reference names to re-enter in DSH.

## Related Documentation

- [Migration & Agent Import Guide](/dsh-config-manager-website/en/docs/migration-guide/)
- [Contracts & Formats](/dsh-config-manager-website/en/developers/contracts-and-formats/)
