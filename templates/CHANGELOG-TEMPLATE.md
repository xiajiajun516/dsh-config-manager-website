# Changelog Display Template

> Defines how upstream GitHub Releases from `xiajiajun516/dsh-config-manager` are presented on `/<lang>/changelog/`.
> **Core Rule**: Preserve upstream release technical meaning accurately — do NOT rewrite release entries in a way that distorts behavior, versions, or caveats.

## 1. Per-Release Card Structure

Each release rendered from `src/data/releases.json` displays:

```markdown
### vX.Y.Z · YYYY-MM-DD  [Latest badge if newest] [Pre-release badge if prerelease]

**Theme / Summary** — Preserved directly from upstream release header when present.

- Rendered (sanitized) release body highlighting Added / Changed / Fixed / Removed / Security sections.

[View original release on GitHub ↗](https://github.com/xiajiajun516/dsh-config-manager/releases/tag/vX.Y.Z)
```

## 2. Bilingual Presentation Rules

- UI chrome around releases (headings, badges, `"Latest"`, `"Pre-release"`, `"Published on"`, `"View on GitHub"`, `"No releases loaded"`, `"Last synced"`) MUST be localized via `src/i18n/ui.ts`.
- Upstream `CHANGELOG.md` and GitHub Releases already include bilingual (Chinese + English) bullet entries. Display faithfully with clear link to the original GitHub Release so readers can verify verbatim notes.
- Do NOT strip caveats, issue references (`#261`), or security notes from upstream release bodies.

## 3. Graceful Degradation

- If `src/data/releases.json` reports `status: "unavailable"` or contains zero entries, render a localized notice with a direct link to `https://github.com/xiajiajun516/dsh-config-manager/releases` instead of showing an empty broken list or fabricated entries.
