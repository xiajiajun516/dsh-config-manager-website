# Phase 6 Audit Report — Repository Creation, First Deployment & Live Verification

> **Status**: Complete (Phase 6 first deployment) — this report and the ADR-013 follow-up are delivered through a pull request.
> **Date**: `2026-12-30` (Europe/Berlin); GitHub run times below are UTC.
> **Pre-deployment commit**: `3315486` (local `main`); first push deployed `3315486`.
> **Local `main` after the sync verification**: `61a7460` (the bot commit produced by the sync workflow).
> **Environment**: Windows · Node `v24.13.0` · npm `11.19.0` · `gh` `2.96.0` authenticated as `xiajiajun516` · Astro `7.5.4`.
> **Authorized scope**: the maintainer approved the Phase 6 decision brief (`audit/phase-6-deployment-decisions.md`) with "全部按推荐" and chose MIT for the license. D2=B proved infeasible on a user-owned repository; after two further explicit decisions (C, then C′) the final policy is package C′. The repository was created, `main` pushed, Pages deployed and verified; `spike/svgo-overrides-test` was not merged, no spike branch was pushed, the main repository was not modified, and no custom domain was configured.

## 1. Outcome

- Public repository created: `https://github.com/xiajiajun516/dsh-config-manager-website` (empty; no auto-generated README/license; default branch `main`).
- First deployment succeeded: CI run `52629260204` (success) and Deploy GitHub Pages run `52629260245` (success, including the `Verify & Build Site` job and the `Deploy to GitHub Pages` job).
- Live site: `https://xiajiajun516.github.io/dsh-config-manager-website/`. HTTP, SEO/404 and live browser search checks passed (§5).
- Final `main` protection: ruleset `Protect main` (id `30841402`), rules `deletion` and `non_fast_forward` only; no PR rule, no required status check, no bypass actors. Classic branch protection is not enabled. Direct maintainer pushes and automated snapshot pushes are allowed; the deploy verification remains the publication gate.
- Automation verified end to end: `sync-releases.yml` refreshed stale snapshot timestamps, committed and pushed the bot commit `61a7460` using `GITHUB_TOKEN`, and dispatched deploy run `52633427856` via `workflow_dispatch` (success).
- Residual dependency risk, manual-review items and the C′ limitation are recorded in §6 and §7.

## 2. Decision outcomes

| ID | Final outcome | Details |
| --- | --- | --- |
| **D1** | **A** — empty public repository, push `main` only | `xiajiajun516/dsh-config-manager-website` is public with default branch `main` and a repository homepage pointing at the Pages URL. Only `main` was pushed; `spike/astro-7-upgrade` and `spike/svgo-overrides-test` remain local. |
| **D2** | **B → C → C′** (final: lightweight protection with unattended sync) | B was rejected by GitHub on this user-owned repository: adding the GitHub Actions app as a ruleset bypass actor returned HTTP 422 ("Actor GitHub Actions integration must be part of the ruleset source or owner organization"). C was then selected; requiring the CI check was tested at both layers and blocked pushes: a ruleset `required_status_checks` rule rejected a direct push (`GH013 ... Required status check ... is expected`), and classic branch protection rejected the sync bot's push (run `52631298977`, `GH006 Protected branch update failed ... protected branch hook declined`). The maintainer then selected C′: keep direct pushes and unattended sync, drop the mandatory CI check; see [ADR-013](../.governance/DECISIONS.md). |
| **D3** | **A** — documented residual-risk exception | ADR-012 accepted: no dependency change, `experimental.svgOptimizer` stays disabled, Dependabot alerts/security updates and secret scanning/push protection are enabled, review by `2027-01-31`. Evidence in [dependency-security-audit.md](./dependency-security-audit.md) §9. |
| **D4** | Applied and verified | Actions default workflow permissions read-only; "Allow GitHub Actions to create and approve pull requests" off; Pages source GitHub Actions; Dependabot alerts + automated security updates on; secret scanning + push protection on; `github-pages` environment restricted to `main`; no required reviewers. |
| **D5** | H1, H4 applied; H2 MIT; H3 open; H5 deferred | `persist-credentials: false` on verification checkouts; docs corrected; MIT `LICENSE` added with copyright `2026 xiajiajun516`; the maintainer's own spot-check of the 30 English release digests has **no recorded sign-off** in this phase (Phase 5.2's DSH review remains the only review); Astro was kept at `7.5.4` (7.5.5 does not fix the advisories). |

## 3. Pre-deployment changes (`3315486`)

- `.github/workflows/sync-releases.yml`: added `actions: write`; the commit step now exposes a `changed` output; a new final step runs `gh workflow run deploy-pages.yml --repo "$GITHUB_REPOSITORY" --ref main` only when a snapshot commit happened. This is necessary because a `GITHUB_TOKEN` push does not trigger push-based workflows (documented in [DATA-SYNC-ARCHITECTURE.md](../architecture/DATA-SYNC-ARCHITECTURE.md) §6).
- `.github/workflows/ci.yml`, `.github/workflows/deploy-pages.yml`: verification checkouts set `persist-credentials: false` (the sync job keeps credentials to push).
- `scripts/guards/check-ci-gates.mjs`: now rejects a git-pushing workflow that neither opens a PR nor dispatches deploy; requires `actions: write` for that dispatch; requires `persist-credentials: false` on verification checkouts. Its deploy-gating check was narrowed to the actual `actions/deploy-pages@` action so a dispatch reference is not misclassified as a deploy job.
- `scripts/run-stress-test.mjs`: added ST-40 (automated git push without deploy dispatch), ST-41 (dispatch without `actions: write`) and ST-42 (compliant sync dispatch + hardened checkout); the suite is now **42 cases**.
- `LICENSE`: MIT, copyright `2026 xiajiajun516`.
- `.governance/DECISIONS.md`: added ADR-011 (B; later superseded by ADR-013) and ADR-012 (SVGO residual risk); corrected `architecture/DATA-SYNC-ARCHITECTURE.md`, `quality/RELEASE-POLICY.md`, `quality/SECURITY-POLICY.md`, `quality/QUALITY-STANDARDS.md`, `quality/GOVERNANCE-STRESS-TEST.md` and `README.md`; added `audit/dependency-security-audit.md` §9.
- **Local verification at `3315486`**: `npm run check:all` exited `0` — governance 7/7, guards 8/8, stress 42/42, lint 0, typecheck 58 files 0 errors/0 warnings/0 hints, unit 32/32, build 126 HTML pages, Pagefind 124 pages / 26,423 words, smoke 126/126 pages / 124/124 localized sitemap URLs / 5,431 refs / 23/23 HTTP 200, external links 180/180, Playwright 162/162.

## 4. Repository settings (verified after setup)

| Setting | Verified state |
| --- | --- |
| Repository | `xiajiajun516/dsh-config-manager-website`, public, default branch `main`, homepage `https://xiajiajun516.github.io/dsh-config-manager-website/` |
| Actions default permissions | `default_workflow_permissions: read`; `can_approve_pull_request_reviews: false` |
| Pages | `build_type: workflow`; URL `https://xiajiajun516.github.io/dsh-config-manager-website/`; no CNAME |
| Dependabot alerts | enabled (`GET /vulnerability-alerts` → HTTP 204) |
| Dependabot security updates | `enabled: true, paused: false` |
| Secret scanning / push protection | both `enabled` |
| `github-pages` environment | deployment branch policy: `main` only; one `branch_policy` protection rule; no required reviewers |
| Ruleset `Protect main` (id `30841402`) | active, target `branch`, condition `refs/heads/main`, rules `deletion` + `non_fast_forward`, `bypass_actors: []` |
| Classic branch protection | not enabled (deleted after the C′ decision) |
| Remote | `origin` → `https://github.com/xiajiajun516/dsh-config-manager-website.git` |

The first push (`3315486`) was made before the ruleset was created, because the exact CI check-run name did not exist until after the first run. Dependabot opened five PRs immediately after the repository was published (§6).

## 5. Workflow runs and live verification

### 5.1 Run history (UTC, 2026-12-29)

| Run | Workflow / event | Commit | Result | Notes |
| --- | --- | --- | --- | --- |
| `52629260204` | CI / `push` | `3315486` | success | First CI run on `main`. |
| `52629260245` | Deploy GitHub Pages / `push` | `3315486` | success | Verify job 22:39:10–22:40:38Z; deploy job 22:40:53–22:41:05Z; first publication. |
| `52629368447`, `52629373347`, `52629380997`, `52629390607`, `52629434335` | CI / `pull_request` | Dependabot PR heads | success | CI on the five Dependabot PRs; none merged. |
| `52631210795` | CI / `push` | `1c93893` | success | Test commit with stale `fetchedAt`. |
| `52631210988` | Deploy GitHub Pages / `push` | `1c93893` | success | Test publication of the stale timestamps. |
| `52631298977` | Sync / `workflow_dispatch` | `1c93893` | **failure** | Sync produced commit `7aa1178` but `git push` was rejected by classic branch protection: required status check missing (`protected branch hook declined`). The commit was not pushed. Evidence for the C′ decision. |
| `52631585465` | CI / `push` | `62a1249` | success | Revert of the first stale-timestamp test commit. |
| `52631585444` | Deploy GitHub Pages / `push` | `62a1249` | success | Restored the displayed sync dates. |
| `52633357783` | CI / `push` | `0c1ed14` | success | Second stale-timestamp test commit (after the C′ decision). |
| `52633357734` | Deploy GitHub Pages / `push` | `0c1ed14` | success | Deploy of the test commit. |
| `52633357215` | Sync / `workflow_dispatch` | `0c1ed14` | success | All steps success: sync, verify (tests/guards/build/smoke), commit/push (`61a7460`), dispatch deploy. |
| `52633427856` | Deploy GitHub Pages / `workflow_dispatch` | `61a7460` | success | Dispatched by the sync run; verify job 23:07:32–23:09:14Z; deploy job 23:09:29–23:09:38Z. |

**Sync dispatch verification detail**: test commit `0c1ed14` changed only `fetchedAt` in `src/data/github.json` and `src/data/releases.json` to `2026-12-25T12:00:00.000Z` (older than the script's 3-day refresh threshold, while still under the site's 7-day stale badge threshold). Sync run `52633357215` refreshed both files to `2026-12-29T23:05:36.168Z`, committed them as `61a74608fc064c6547acc874f48580dafe78f750` ("chore(data): sync GitHub metadata and releases snapshot"), pushed with `GITHUB_TOKEN`, and dispatched run `52633427856`. Local `main` was fast-forwarded to `61a7460` with `git pull --ff-only`.

The test/revert commits `1c93893`, `62a1249` and `0c1ed14` are intentionally left in the public history as an audit trail; they only changed `fetchedAt` in the two snapshot files, and the final values are fresh.

### 5.2 Live verification

Performed after the first deployment and re-checked after run `52633427856` completed (final re-check at `2026-12-29T23:10:41Z`):

| URL | HTTP | Size |
| --- | ---: | ---: |
| `/` | 200 | 3,495 B |
| `/en/` | 200 | 52,942 B |
| `/zh-cn/` | 200 | 52,747 B |
| `/en/features/` | 200 | 30,608 B |
| `/en/docs/quick-start/` | 200 | 34,637 B |
| `/en/developers/architecture-overview/` | 200 | 32,690 B |
| `/en/changelog/` | 200 | 80,798 B |
| `/en/community/` | 200 | 28,388 B |
| `/en/changelog/v0.20.0/` | 200 | 36,995 B |
| `/zh-cn/changelog/v0.15.0/` | 200 | 122,442 B |
| `/sitemap-index.xml` | 200 | 220 B |
| `/sitemap-0.xml` | 200 | 47,013 B |
| `/robots.txt` | 200 | 109 B |
| `/favicon.svg` | 200 | 1,009 B |
| `/images/og-cover.png` | 200 | 103,038 B |
| `/pagefind/pagefind.js` | 200 | 47,228 B |
| `/pagefind/pagefind-entry.json` | 200 | 239 B |
| `/this-route-does-not-exist/` | 404 | 4,342 B custom error body containing "Page Not Found" and links to `/en/` and `/zh-cn/` |

- `robots.txt` points at `https://xiajiajun516.github.io/dsh-config-manager-website/sitemap-index.xml`; `sitemap-0.xml` contains **125** `<loc>` entries (124 localized pages + root `/`).
- `/en/` exposes canonical URL, `hreflang` `zh-CN` / `en` / `x-default`, Open Graph tags and JSON-LD. The root page contains the language-detection redirect logic and `localStorage` preference code.
- Pagefind assets are served from the subpath, and live browser search was exercised with Playwright against the deployed site: English `/en/` search for `backup` returned 8 results, all under `/dsh-config-manager-website/en/`; Chinese `/zh-cn/` search for `备份` returned 8 results, all under `/dsh-config-manager-website/zh-cn/`; 0 console/page errors.
- The full browser/axe suite continued to pass locally (162/162) and in the remote CI/deploy verification jobs. Screen-reader, real-device, 200% zoom and cross-browser checks remain outside this automation (same limits as Phase 5).

## 6. Dependabot and follow-up items

- Dependabot opened five PRs on repository creation, all with successful CI runs at the time observed:
  - `#1` `actions/setup-node` 4.4.0 → 7.2.0
  - `#2` `actions/upload-pages-artifact` 3.0.1 → 5.0.1
  - `#3` `actions/deploy-pages` 4.0.5 → 5.0.1
  - `#4` `actions/checkout` 4.4.0 → 7.0.1
  - `#5` `eslint-plugin-astro` 1.7.0 → 3.2.3 (major; conflicts with the Node-range reasoning recorded in ADR-009 and must not be merged without a new compatibility review)
- None of these PRs was reviewed or merged in Phase 6; they remain open for a separate dependency-review change.
- Two Dependabot update runs for `domutils` and `css-what` concluded `failure` and opened no PR; GitHub's security overview reports **9 open alerts (2 high, 7 medium)** for the same `domutils`/`css-what` chain, while `npm audit` reports 5 entries (2 high, 3 moderate). The ADR-012 exception applies to the whole chain.
- **H3 manual review**: the maintainer's spot-check of the 30 English release digests is still a recommended manual action; no sign-off was recorded in this phase.

## 7. Residual risks and limitations

1. **No PR gate on `main` (C′)**: GitHub does not allow the GitHub Actions app to bypass a ruleset on a user-owned repository, and a required status check (ruleset or classic) rejects the sync bot's `GITHUB_TOKEN` push. `main` therefore allows direct pushes by the maintainer and the sync workflow; deletion and force-push are blocked. A broken commit can land on `main`, but the deploy workflow re-runs every gate and does not publish a failing build. Pull requests and PR CI remain available and recommended for human changes. See ADR-013 for the full rationale and for the conditions under which to revisit (organization-owned repository, GitHub changes, or an explicitly approved PAT/app-token design).
2. **SVGO advisory chain**: 2 High + 3 Moderate per `npm audit` (9 alerts per Dependabot) remain; ADR-012 accepts them with controls and a review by `2027-01-31`. Do not enable `experimental.svgOptimizer`; `spike/svgo-overrides-test` remains unmerged.
3. **`npm audit` is not a deploy gate**; the exception and re-audit are manual. Upstream `svgo` still has no fixed release.
4. **Dependabot PRs need review**; major action upgrades and the `eslint-plugin-astro` major need their own compatibility/security review before merging.
5. **External links gate is network-dependent**; transient network/API failures can block remote verification/deployment.
6. **Manual accessibility/performance QA limits** from Phase 5 remain (no screen-reader, real-device, 200% zoom or Firefox/WebKit verification); axe/Playwright checks are not a WCAG certification.
7. **The test/revert commits** `1c93893`, `62a1249` and `0c1ed14` are part of public history; they only altered `fetchedAt` and were used to validate protection and sync behavior.
8. **No custom domain/CNAME**; the site uses the project Pages URL and the existing `site`/`base` configuration.

## 8. Verification of this report change

Local checks on the final tree (report + ADR-013/docs updates) before commit: `node scripts/check-governance.mjs`, `npm run check:guards`, `npm run check:stress` and `npm run lint` were run and passed. The pull request that delivers this report re-runs the complete CI ladder (`ci.yml`) before merge; the merge then triggers `deploy-pages.yml` on `main`, which must pass before publishing. Run IDs for that final pull request are in the maintainer's delivery message and the GitHub Actions run history.
