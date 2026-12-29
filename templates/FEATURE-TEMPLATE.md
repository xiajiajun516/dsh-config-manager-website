# Standard Feature Page Template

> Copy this template for every **verified `Implemented`** feature page under `src/content/features/{zh-cn,en}/`.
> **Rule**: Never create a public feature page claiming an unimplemented or planned capability is shipped. Verify status in `audit/feature-matrix.md` first.

```markdown
---
title: "Feature Name"
description: "One-sentence factual explanation of what this feature does."
lang: "en"                        # "en" | "zh-cn"
section: "features"
order: 10                         # Integer order on Features index
status: "implemented"             # Verify against audit/feature-matrix.md
lastVerified: "YYYY-MM-DD"
sourceRef: "src/module/file.ts, src/module/file.test.ts"
sourceHash: "v0.20.0"
---

Concise summary of the feature and the concrete user problem it solves.

## Overview

Explain how the feature works at a user-accessible level (no unverified claims or hype).

## Applicable Scenarios

- Scenario 1: Concrete situation where a user needs this feature.
- Scenario 2: Cross-machine / team / recovery use case.

## How to Use

### In DSH UI

Step-by-step verified navigation path (e.g., **Settings → Backup & Migration → ...**).

### Via CLI

```bash
# Verified command from src/cli/help.ts (omit if UI-only)
dcm <command> --help
```

## Limitations

- Verified limitation 1 (from `docs/known-issues/known-limits.md` or source code).
- Verified limitation 2.

## Security & Precautions

- Data/secret boundary notes (e.g., default excludes API keys; pre-operation snapshot behavior).
- Actions requiring restart or explicit user confirmation.

## Related Documentation

- [Relevant User Guide](/dsh-config-manager-website/en/docs/example/)
- [Relevant Developer Contract](/dsh-config-manager-website/en/developers/contracts-and-formats/)
```

## Authoring Checklist

- [ ] Feature status matches `audit/feature-matrix.md` (`Implemented` only for standard feature pages).
- [ ] Limitations and precautions are explicitly documented (never hidden).
- [ ] Both `zh-cn` and `en` counterparts created in the same PR.
- [ ] Screenshots (if included) are verified real assets or clearly labeled `Demo / Illustrative`.
