# Integration Contracts

> Defines the exact contracts between `dsh-config-manager-website` and all external systems.

## 1. Upstream Main Repository (`xiajiajun516/dsh-config-manager`)

- **Access mode**: Strictly **read-only** from all website tasks and CI jobs.
- **Repository URL**: `https://github.com/xiajiajun516/dsh-config-manager`
- **Assets consumed**: Copied/optimized snapshots of verified visual assets (`icon.svg`, `assets/screenshot-{overview,backups,sync,profiles}-{en,zh}.png`, bilingual light/dark SVGs). Each copied asset records provenance in `audit/technical-findings.md` (and `public/images/PROVENANCE.md` in Phase 4).
- **No direct cross-repo submodule**: Keeps website builds fast, self-contained, and decoupled from main-repo commit churn.

## 2. GitHub REST API Contract (ADR-005 Accepted)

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

## 3. npm Registry Contract (Deferred — Disabled in Phase 1–6)

- Package URL: `https://www.npmjs.com/package/dsh-config-manager` (linkable for installation context only).
- **Download counts policy (confirmed `2026-12-29`)**: npm download counts MUST **NOT** be displayed or fetched in Phase 1–6. Only reliably fetched GitHub Stars, Forks, Latest Release, Latest Version, and release dates are shown. Any future npm download integration requires updating this contract and `ADR-005` per [`.governance/CHANGE-POLICY.md`](../.governance/CHANGE-POLICY.md).

## 4. Community & Support Links Contract

- Only verified GitHub community links are permitted: Repository, bilingual Issue templates, Discussions, Security Advisories, and Contributing.
- **Verified Discord invite allowlist (`ADR-016`)**: Only the upstream-verified official invite `https://discord.gg/bQRM3YVTKw` (PR `#285`, commits `ce3620d7` / `8f3b31e6`) is permitted. Do NOT create, placeholder, or fabricate any other Discord invite link (`discord.gg/*` or `discord.com/invite/*`). Enforced by `scripts/guards/check-feature-truthfulness.mjs` and `scripts/check-dist-smoke.mjs`.
- **Author support links (`ADR-016`)**: Voluntary GitHub Sponsors (`https://github.com/sponsors/xiajiajun516`, `.github/FUNDING.yml`) and read-only copied upstream WeChat tip QR (`src/client/about/assets/wechat-tip-qr.png` → `public/images/support/wechat-tip-qr.png`).

## 5. GitHub Pages Hosting Contract (Authorized for Phase 6)

- **Repository**: `https://github.com/xiajiajun516/dsh-config-manager-website` (Public, created in Phase 6).
- **Production origin**: `https://xiajiajun516.github.io`
- **Base path**: `/dsh-config-manager-website/`
- **Main repo metadata**: Do **NOT** modify `xiajiajun516/dsh-config-manager` `homepageUrl`, workflows, or files.
- **Domain**: Free GitHub Pages domain only — no custom domain purchase.
- All internal links, favicon, OG images, stylesheets, scripts, Pagefind bundle paths, and `404.html` navigation links MUST resolve cleanly under `/dsh-config-manager-website/`.
- Verify subpath integrity automatically during Phase 5 build & Playwright checks (serving `dist/` under `/dsh-config-manager-website/`).
