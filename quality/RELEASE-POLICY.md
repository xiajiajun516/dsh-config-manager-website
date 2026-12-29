# Release & Deployment Policy

> Defines how `dsh-config-manager-website` builds, deploys to GitHub Pages, syncs upstream releases, and rolls back safely.

## 1. Continuous Deployment (GitHub Pages)

- **Branch model**: `main` is the single deployable branch. The `Protect main` ruleset blocks deletions and force-pushes. It does not require a PR or a status check: required checks blocked the sync bot's `GITHUB_TOKEN` push on this user-owned repository, and the GitHub Actions app is not available as a bypass actor (ADR-013). Pull requests still run CI and are recommended for human changes; the deploy workflow's verification remains the publication gate.
- **Deploy gate**: `.github/workflows/deploy-pages.yml` runs **only** after all quality gates in [`QUALITY-STANDARDS.md`](QUALITY-STANDARDS.md) pass (`needs: verify-and-build`), and grants `pages: write` / `id-token: write` only to the dedicated deploy job.
- **No partial publishes**: A failed lint, typecheck, translation check, link check, build, or test MUST abort deployment and preserve the previous live GitHub Pages site.
- **Post-deploy verification**: Phase 6 checks the live GitHub Pages URL (`https://xiajiajun516.github.io/dsh-config-manager-website/`), verifying HTTP 200 on `/`, `/zh-cn/`, `/en/`, static assets, and `404.html`.

## 2. Upstream Release Sync Workflow

When `xiajiajun516/dsh-config-manager` publishes a new Release:

1. **Detection**: Scheduled workflow (`sync-releases.yml`, e.g., daily + manual `workflow_dispatch`) runs `scripts/sync-github-data.mjs`.
2. **Data update**: Updates `src/data/github.json` (stars, forks, latest tag/date) and `src/data/releases.json` (published non-draft releases).
3. **Changelog display**: Changelog page renders the updated release list automatically with links to the original GitHub Release URLs.
4. **Docs review check**: When `latestRelease.tag` advances, generate a concise review checklist reminder (checking Installation, Compatibility `engines.dsh`/`engines.node`, new CLI flags, or breaking changes).
5. **Sync push and deployment**: when the snapshot actually changed, the sync job commits only `src/data/github.json` and `src/data/releases.json`, pushes `main` and dispatches `deploy-pages.yml` via `workflow_dispatch` (a push made with `GITHUB_TOKEN` does not trigger `push`-based workflows). The deploy workflow re-runs the full verification and publishes (ADR-013). A new upstream release without both localized digests fails `npm test` before the commit step and is not pushed automatically (ADR-010).
6. **No blind auto-rewrite**: Automation MUST **never** automatically rewrite feature descriptions, architecture docs, or translated tutorials without review.

## 3. Rollback Procedure

If a deployed change causes a broken page, layout regression, or factual error:
1. Revert the offending commit on `main` (`git revert <sha>` — never force-push/rewrite shared history).
2. Wait for CI verification gates to pass.
3. Let GitHub Actions redeploy the clean static build to GitHub Pages.
4. Document the root cause and add a regression check if applicable.

## 4. Versioning

The website repository follows continuous deployment rather than semver package releases. Every documentation snapshot records the **upstream plugin version** it was verified against in `sourceHash` (e.g., `v0.20.0`).
