---
title: "Release Process"
description: "Automated release pipeline from CHANGELOG finalization and version sync through npm Trusted Publishing (OIDC) and GitHub Releases."
lang: "en"
section: "developers"
order: 90
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "DEVELOPERS.md, .github/workflows/publish.yml"
sourceHash: "v0.20.0"
---

The main repository ships via `.github/workflows/publish.yml` using **npm Trusted Publishing (OIDC)** with zero long-lived npm tokens.

## Release Steps

1. **Finalize `CHANGELOG.md`** (must be committed before tagging):

```bash
node .github/scripts/changelog-section.mjs release X.Y.Z
git add CHANGELOG.md
git commit -m "docs(changelog): X.Y.Z"
```

2. **Sync version references** across `package.json`, `PLUGIN_VERSION` in `src/index.ts`, and the version header of `docs/contracts/compat-matrix.md`.
3. **Commit and push the annotated tag**:

```bash
git tag -a vX.Y.Z -m vX.Y.Z
git push origin main --tags
```

## Automated Publishing Pipeline

`.github/workflows/publish.yml` enforces strict pre-publish gates:

1. Shared verify ladder (`.github/actions/verify`: install → typecheck → tests → guards → build → bundle guard → `npm pack`).
2. **Tag guard**: Enforces valid semver tag syntax matching `package.json`.
3. **Release notes guard** (before `npm publish`): Extracts bilingual CHANGELOG highlights, checks template compliance, and dry-runs `.github/release-notes-template.md` — failing fast before any immutable npm publish.
4. **`npm publish --ignore-scripts --access public --provenance`** (OIDC).
5. **Create GitHub Release**: Attaches `dist/dsh-config-manager-*.tgz` and rendered bilingual notes.
