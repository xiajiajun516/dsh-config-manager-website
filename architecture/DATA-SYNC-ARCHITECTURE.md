# Automated GitHub Data & Releases Sync Architecture

> **Phase 2 Deliverable** · **Implements**: **ADR-005 (`Accepted`)**
> **Scope**: Syncs verified GitHub repository metadata and published releases ONLY. **Zero npm download stats** in Phase 1–6.

## 1. Architecture Flow

```text
GitHub Schedule (0 2 * * * UTC) / Manual workflow_dispatch
                    │
                    ▼
   .github/workflows/sync-releases.yml (permissions: contents: write, actions: write)
                    │
                    ▼
        scripts/sync-github-data.mjs (Node 24 native fetch, 15s timeout)
        ├── GET https://api.github.com/repos/xiajiajun516/dsh-config-manager
        └── GET https://api.github.com/repos/xiajiajun516/dsh-config-manager/releases?per_page=30
                    │
        ┌───────────┴────────────┐
        ▼ (HTTP 200 valid)       ▼ (403/429/5xx/network error)
  Validate & Sanitize      Preserve last valid JSON snapshot
  (strip unsafe HTML,      (keep original fetchedAt; or write
   drop draft releases)     status: "unavailable" if none exists)
        │                        │
        └───────────┬────────────┘
                    ▼
        src/data/github.json
        src/data/releases.json
                    │
                    ├──► Tag changed? Write Release Review Checklist to job summary
                    │    (NEVER auto-rewrite docs prose or translations)
                    ▼
        Changed? → Commit snapshots → push main (direct push; ruleset protects deletion/force-push only)
                 → workflow_dispatch deploy-pages.yml → verify & build → Pagefind → GitHub Pages Deploy
```

## 2. HTTP Request Specification

| Parameter | Value |
| --- | --- |
| Auth Header | `Authorization: Bearer ${GITHUB_TOKEN}` (only when running inside CI; optional locally) |
| Accept Header | `application/vnd.github+json` |
| API Version | `X-GitHub-Api-Version: 2022-11-28` |
| User-Agent | `dsh-config-manager-website-sync` |
| Timeout | `15_000 ms` via `AbortSignal.timeout(15000)` |
| Retry Policy | Up to 2 retries with exponential backoff (`1s`, `3s`) **only** on network reset / HTTP `502`/`503`/`504`. Never hammer on HTTP `403`/`429` rate limit. |
| Draft Filtering | Skip `release.draft === true`. Keep `release.prerelease === true` tagged explicitly so Changelog shows accurate badges. |

## 3. Exact Snapshot JSON Schemas

### 3.1 `src/data/github.json`

```json
{
  "status": "ok",
  "fetchedAt": "2026-12-29T18:34:40.000Z",
  "repo": "xiajiajun516/dsh-config-manager",
  "url": "https://github.com/xiajiajun516/dsh-config-manager",
  "stars": 469,
  "forks": 31,
  "license": "MIT",
  "defaultBranch": "main",
  "latestRelease": {
    "tag": "v0.20.0",
    "version": "0.20.0",
    "name": "DSH Config Manager v0.20.0",
    "publishedAt": "2026-12-29T14:56:12Z",
    "prerelease": false,
    "url": "https://github.com/xiajiajun516/dsh-config-manager/releases/tag/v0.20.0"
  }
}
```

*Degraded fallback (when no valid prior snapshot exists)*:
```json
{
  "status": "unavailable",
  "fetchedAt": "2026-12-29T18:34:40.000Z",
  "repo": "xiajiajun516/dsh-config-manager",
  "url": "https://github.com/xiajiajun516/dsh-config-manager",
  "stars": null,
  "forks": null,
  "license": "MIT",
  "defaultBranch": "main",
  "latestRelease": null
}
```

**Explicitly excluded fields**: No `npmDownloads`, no `downloads`, no `users`, no `ratings`.

### 3.2 `src/data/releases.json`

```json
{
  "status": "ok",
  "fetchedAt": "2026-12-29T18:34:40.000Z",
  "repo": "xiajiajun516/dsh-config-manager",
  "releases": [
    {
      "tag": "v0.20.0",
      "version": "0.20.0",
      "name": "DSH Config Manager v0.20.0",
      "publishedAt": "2026-12-29T14:56:12Z",
      "prerelease": false,
      "url": "https://github.com/xiajiajun516/dsh-config-manager/releases/tag/v0.20.0",
      "body": "..."
    }
  ]
}
```

## 4. Release Body Sanitization Rules

Before rendering `release.body` Markdown on `/<lang>/changelog/<tag>/` (and deriving index summaries for `/<lang>/changelog/`):
1. Strip `<script>...</script>`, `<iframe>`, `<object>`, `<embed>`, `<style>` blocks completely.
2. Strip inline event handler attributes (`on*=`).
3. Reject/neutralize `javascript:`, `vbscript:`, and `data:text/html` links.
4. Preserve headings, lists, inline code, fenced code blocks, tables, bold/italic, GitHub issue links, and bilingual text verbatim so technical accuracy is never distorted.
5. Add `rel="noopener noreferrer"` to external anchor tags.

## 5. New Release Review Checklist Automation

When `sync-github-data.mjs` detects `newLatest.tag !== prevLatest.tag`, it emits a structured checklist to `$GITHUB_STEP_SUMMARY` (or stdout) prompting maintainer/Agent verification — **without modifying any documentation prose automatically**:
- Verify `engines.node` and `engines.dsh` compatibility changes.
- Verify installation commands (`docs/installation.md`).
- Check if CLI commands (`src/cli/help.ts`), config sections (`src/schema/section-registry.ts`), or Agent tools (`src/core/model-tools.ts`) changed.
- Check if feature status tags in `audit/feature-matrix.md` need updating.
- After manual review, bump `lastVerified` and `sourceHash` across both `zh-cn` and `en` files together.

## 6. Workflow Permissions & Safety

- `.github/workflows/ci.yml`: `permissions: contents: read` (never writes).
- `.github/workflows/sync-releases.yml`:
  - Uses repo-scoped `GITHUB_TOKEN` only — **no PAT targeting `xiajiajun516/dsh-config-manager`**.
  - Runs daily `0 2 * * *` UTC + manual `workflow_dispatch`.
  - Commits **only** `src/data/github.json` and `src/data/releases.json` when content actually changed (ignoring `fetchedAt`-only churn to prevent noisy empty commits). A push made with the repository `GITHUB_TOKEN` does **not** trigger `push`-based workflows, so after pushing it dispatches `.github/workflows/deploy-pages.yml` through `workflow_dispatch` (`gh workflow run`, granted `actions: write`) only when a commit happened. The deploy workflow re-runs its full verification and publishes (ADR-013). The `main` ruleset blocks deletions and force-pushes; it does not require a PR or a status check because a required check at either layer blocked the sync bot's `GITHUB_TOKEN` push (see ADR-013). Pull requests still run CI and are recommended for human changes; the deploy job re-runs all gates before publishing.
- **No main-repo mutation**: Read-only public GET requests only.

## 7. Site-Localized Release Digests (Phase 5.2, ADR-010)

- `src/data/releases.json` remains the unmodified, sanitized upstream snapshot (full bodies, tags, dates, GitHub links) produced by `scripts/sync-github-data.mjs`.
- Changelog index summaries/highlights and localized detail-page meta descriptions come from a **separate** editorial file, `src/data/release-summaries.json`, with one `zh-cn` and one `en` digest per release tag. Summary/highlight wording is website-owned; upstream Release bodies are never edited.
- `getReleaseDigest()` reads the curated digest; `summarizeRelease()` is only a dev-time fallback when a curated entry is missing. Missing/stale coverage fails unit tests; the scheduled sync workflow runs `npm test` before its commit step, so an unreviewed new release cannot be auto-committed without both locale digests.
- Provenance, schema, manual-review requirement and maintenance steps are documented in [`docs/RELEASE-SUMMARIES.md`](../docs/RELEASE-SUMMARIES.md).
