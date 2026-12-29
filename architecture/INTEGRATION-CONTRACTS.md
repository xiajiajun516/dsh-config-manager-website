# Integration Contracts

> Defines the exact contracts between `dsh-config-manager-website` and all external systems.

## 1. Upstream Main Repository (`xiajiajun516/dsh-config-manager`)

- **Access mode**: Strictly **read-only** from all website tasks and CI jobs.
- **Repository URL**: `https://github.com/xiajiajun516/dsh-config-manager`
- **Assets consumed**: Copied/optimized snapshots of verified visual assets (`icon.svg`, `assets/screenshot-{overview,backups,sync,profiles}-{en,zh}.png`, bilingual light/dark SVGs). Each copied asset records provenance in `audit/technical-findings.md` (and `public/images/PROVENANCE.md` in Phase 4).
- **No direct cross-repo submodule**: Keeps website builds fast, self-contained, and decoupled from main-repo commit churn.

## 2. GitHub REST API Contract (ADR-005 Proposed)

Endpoints consumed strictly by CI/build script `scripts/sync-github-data.mjs` (never directly by visitor browsers):

| Endpoint | Fields Consumed | Purpose |
| --- | --- | --- |
| `GET /repos/xiajiajun516/dsh-config-manager` | `stargazers_count`, `forks_count`, `open_issues_count`, `pushed_at`, `license.spdx_id`, `html_url`, `default_branch` | Display verified repository stats on Home & Community |
| `GET /repos/xiajiajun516/dsh-config-manager/releases?per_page=30` | `tag_name`, `name`, `published_at`, `prerelease`, `draft`, `html_url`, `body` | Display Changelog & latest version badge |

### Output Snapshot Schemas

**`src/data/github.json`**:
```json
{
  "status": "ok",
  "fetchedAt": "2026-12-29T18:00:00.000Z",
  "repo": "xiajiajun516/dsh-config-manager",
  "url": "https://github.com/xiajiajun516/dsh-config-manager",
  "stars": 469,
  "forks": 31,
  "license": "MIT",
  "latestRelease": {
    "tag": "v0.20.0",
    "version": "0.20.0",
    "name": "DSH Config Manager v0.20.0",
    "publishedAt": "2026-12-29T14:56:12Z",
    "url": "https://github.com/xiajiajun516/dsh-config-manager/releases/tag/v0.20.0"
  }
}
```
*(Values shown above reflect actual verified `gh repo view` output recorded on `2026-12-29`.)*

### Rate-Limit & Failure Contract
- Use `GITHUB_TOKEN` (least-privilege `contents: read`) in GitHub Actions to avoid anonymous 60 req/hr throttling.
- Always send `Accept: application/vnd.github+json` and an explicit `User-Agent: dsh-config-manager-website-sync`.
- Skip `draft: true` releases; clearly badge `prerelease: true` releases if displayed.
- On timeout, HTTP 403/429, or 5xx error:
  - Preserve the last known valid committed JSON snapshot (keeping its original `fetchedAt`).
  - If no prior snapshot exists, emit `{ "status": "unavailable", "fetchedAt": "<ISO>", ... }` so UI hides missing numeric fields cleanly instead of showing `0`, `NaN`, or fake numbers.
- **Sanitization**: Render Release `body` markdown through a safe sanitizer/renderer — never inject raw untrusted HTML scripts into the DOM.

## 3. npm Registry Contract (Optional / Conditional)

- Package URL: `https://www.npmjs.com/package/dsh-config-manager`
- **Download counts policy**: Monthly/weekly download counts are **NOT** displayed by default unless explicitly enabled with a verified live npm API source (`https://api.npmjs.org/downloads/point/last-month/dsh-config-manager`), explicit attribution label, and graceful omission on failure. Never hardcode stale or fabricated download counts.

## 4. GitHub Pages Hosting Contract

- **Production origin**: `https://xiajiajun516.github.io`
- **Base path**: `/dsh-config-manager-website/`
- All internal links, favicon, OG images, stylesheets, scripts, Pagefind bundle paths, and `404.html` navigation links MUST resolve cleanly under `/dsh-config-manager-website/`.
- Verify subpath integrity automatically during Phase 5 build & Playwright checks (serving `dist/` under `/dsh-config-manager-website/`).
