# Phase 6 Pre-Deployment Decision Brief

> **Status**: Draft for maintainer decision — **Phase 6 has not started**
> **Date**: 2026-12-29 (Europe/Berlin)
> **Baseline**: `main` @ `8731d2c` (clean working tree, no remote)
> **Scope of this document**: decision record for the Phase 6 preparation step. This preparation produced only read-only verification and this file. No repository was created, nothing was pushed or deployed, `spike/svgo-overrides-test` remains unmerged, and the main repository was not modified.

> **Outcome (`2026-12-30`)**: D2=B could not be applied on this user-owned repository (GitHub rejects the GitHub Actions app as a ruleset bypass actor, and required checks block the sync bot's push). After two further maintainer decisions the final policy is package C′: lightweight deletion/force-push protection with unattended sync and no mandatory PR check. See ADR-013 and [phase-6-audit.md](./phase-6-audit.md).

## 1. Verified state at decision time

| Item | Observed (2026-12-29) | Evidence |
| --- | --- | --- |
| Local Git | `main` @ `8731d2c`, clean; no remote, no tags. Local branches: `main`, `spike/astro-7-upgrade` (merged, `6e2bbc0`), `spike/svgo-overrides-test` (unmerged, `3dfb461`). | `git status`, `git branch -vv`, `git remote -v` |
| Target repository | `xiajiajun516/dsh-config-manager-website` returns HTTP 404 (not created). | `gh api repos/xiajiajun516/dsh-config-manager-website` |
| Upstream repository | `xiajiajun516/dsh-config-manager` is public, default branch `main`, license MIT. | `gh api repos/xiajiajun516/dsh-config-manager` |
| Local GitHub auth | `gh` is signed in as `xiajiajun516`; token scopes include `repo` and `workflow`. | `gh auth status` |
| Sync dry-run | `githubUpdated=false`, `releasesUpdated=false`; no pending snapshot change. | `node scripts/sync-github-data.mjs --dry-run` |
| Tracked content | 235 files, ≈2.23 MB; no `.env`/key/credential files or build/test artifacts tracked. | `git ls-files`, `.gitignore` |
| Dependency audit | 5 advisories: 0 critical, 2 high, 3 moderate. | `npm audit --json` |
| Upstream versions | `astro` latest 7.5.5 (lockfile 7.5.4); `svgo` latest 4.1.0. `svg/svgo#2357` is open, not merged, mergeable; `svg/svgo#2349` is open. | `npm view`, `gh api` |
| Full local gates | Passed in Phase 5.2 at `8731d2c`: 32/32 unit, 162/162 Playwright, 126 pages, 180/180 external links, `check:all` exit 0. Not re-run in full for this documentation-only brief. | [phase-5.2-audit.md](./phase-5.2-audit.md) §9 |

## 2. Two corrections to the Phase 6 plan

### 2.1 A push made with `GITHUB_TOKEN` will not run the deploy workflow

- [`sync-releases.yml`](../.github/workflows/sync-releases.yml) authenticates its checkout/push with the default `GITHUB_TOKEN` credentials and ends with `git push`.
- GitHub's documented behavior: events triggered by `GITHUB_TOKEN` do not create a new workflow run, except `workflow_dispatch` and `repository_dispatch`. A `push` made using `GITHUB_TOKEN` will not run a workflow configured for `push` events ([GitHub Docs — Triggering a workflow](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)).
- Therefore, after the scheduled sync commits `src/data/{github,releases}.json`, **neither `ci.yml` nor `deploy-pages.yml` runs on that commit**. The verification inside the sync job is not a deployment. The live site would remain stale until a human push or a manual `workflow_dispatch` of the deploy workflow.
- The statement in [`architecture/DATA-SYNC-ARCHITECTURE.md`](../architecture/DATA-SYNC-ARCHITECTURE.md) §6 ("which then triggers CI + Pages deploy") is inaccurate and must be corrected as part of whichever D2 option is chosen.
- This does **not** affect the first deployment: that is triggered by a normal human push (or `workflow_dispatch`).

### 2.2 The required PR check must be the CI job, not the deploy job

- [`ci.yml`](../.github/workflows/ci.yml) runs on `pull_request` (job `verify`, display name "Governance, Typecheck, Test, Build & Smoke").
- [`deploy-pages.yml`](../.github/workflows/deploy-pages.yml) runs only on `push` to `main` and `workflow_dispatch`; its `verify-and-build` job does not report on pull requests.
- A ruleset that marks "Verify & Build Site" as a required check would leave pull requests permanently unmergeable. Require only the CI job for PR merges; the deploy job remains the gate for publishing and re-runs verification on the commit being deployed.
- Confirm the exact check-run name in the GitHub UI after the first run. The shorthand "CI / verify-and-build" used in the Phase 5.2 report is not a correct check name.

## 3. Decisions requested

| ID | Decision | Recommended answer |
| --- | --- | --- |
| **D1** | Repository visibility and initial push scope | **A** — empty public repository, push `main` only |
| **D2** | Branch protection, sync push and deploy trigger | **B** — human changes via PR, automated data sync with deploy dispatch |
| **D3** | SVGO advisory chain (2 High + 3 Moderate) | **A** — documented residual-risk exception with controls |
| **D4** | Repository and Pages security settings at creation | **Apply the proposed set** |
| **D5** | Optional pre-deployment items | **H1, H3, H4**; decide LICENSE |

### D1 — Repository visibility and initial push scope

**Recommendation: A.**

| Option | Content | Consequences |
| --- | --- | --- |
| **A (recommended)** | Create `xiajiajun516/dsh-config-manager-website` as an **empty public** repository (no auto-generated README, license or `.gitignore`); push only `main`. | Matches `site`/`base`, `robots.txt` and sitemap URLs; no config changes. The two spike branches remain local; `spike/svgo-overrides-test` stays unmerged. |
| **B** | Create the repository as **private**. | Does not match the goal of a public official site; GitHub Pages and some security features for private repositories depend on the account plan. Requires a separate decision. |
| **C** | Use a **different name or owner**. | Requires changing `astro.config.mjs` (`site`/`base`), `robots.txt`, sitemap expectations and tests. Not recommended now. |

### D2 — Branch protection, sync push and deploy trigger

This combines the ruleset policy with the fix for §2.1. Choose one package.

| Package | Ruleset on `main` | Sync workflow | Human changes | Cost / notes |
| --- | --- | --- | --- | --- |
| **A. PR-first, no bypass** | Require a pull request and the required CI check for every actor, including the GitHub Actions app. | Open a PR from a `sync/...` branch (`contents: write` + `pull-requests: write`); no direct push. | PR + CI. | Strictest. Every changed snapshot (including star/fork count changes) produces a PR. Because PRs created with `GITHUB_TOKEN` need workflow approval before CI runs, a maintainer must approve the run and then merge. The human merge triggers deploy. |
| **B (recommended). Human PR + automated data** | Require a PR and the required CI check; add the **GitHub Actions app** to the bypass list so the sync job can still push. | Keep the direct push. After a commit actually happens, dispatch `deploy-pages.yml` through the workflow-dispatch API (add `actions: write`, dispatch only when changed). | PR + CI; the maintainer is not a bypass actor. | Balance: reviewed human changes, unattended data sync. Requires one small workflow change + ADR before deployment. The bypass is powerful, so the sync workflow must stay minimal, reviewed and SHA-pinned. |
| **C. Lightweight solo** | Restrict deletions and force-pushes only (no PR requirement). | Keep the direct push; add the same deploy dispatch as B (or deploy manually). | Direct push allowed. | Least friction, weakest change control. A broken commit can land on `main`, though the deploy job will not publish it. |

Dispatch is permitted because GitHub documents `workflow_dispatch` as an exception to the no-trigger rule; the dispatch needs the `actions: write` permission in the sync workflow. Under package A no dispatch is needed because a human merge creates the push event.

### D3 — SVGO advisory chain (2 High + 3 Moderate)

Current facts: all five advisories are in `astro@7.5.4 → svgo@4.1.0 → css-select@6.0.0 / css-what@7.0.0 / domutils@3.2.2`. The latest `astro` (7.5.5) still declares `svgo: ^4.1.0`; `svgo` 4.1.0 is still the latest release; the fix PR is open and unmerged. The current build does not enable `experimental.svgOptimizer`, the SVGs are repository-owned files under `public/`, and none of these packages ships to visitors. The deploy workflow does not run `npm audit`. The full evidence is in [phase-5.2-audit.md](./phase-5.2-audit.md) §5 and [dependency-security-audit.md](./dependency-security-audit.md) §8.

| Option | Content | Consequences |
| --- | --- | --- |
| **A (recommended if deploying now)** | Documented residual-risk exception: record maintainer approval in a new ADR and an audit addendum. Controls: do not enable `experimental.svgOptimizer` or any SVG optimizer path while unresolved; keep SVG/CSS inputs repository-owned; enable Dependabot alerts and security updates; re-audit before each dependency change and when an upstream release lands; review no later than 2027-01-31 if nothing changes upstream. | The site can be deployed now; the build-time-only toolchain advisories remain visible to scanners. Requires an explicit maintainer decision and a policy exception ([SECURITY-POLICY.md](../quality/SECURITY-POLICY.md) currently says to resolve high/critical issues promptly). |
| **B** | Apply the temporary overrides from `spike/svgo-overrides-test` after re-verification on the current tree; expect `npm audit` 0; run the full gates; record an ADR with a removal condition for the upstream fix. | Clears the audit now, but crosses major versions and adds maintenance burden. Not recommended unless a zero-advisory audit is mandatory. |
| **C** | Do not deploy until upstream publishes a fixed chain. | Cleanest dependency posture, but blocks Phase 6 indefinitely. |

The `spike/svgo-overrides-test` branch is not merged under any option without a new explicit decision.

### D4 — Repository and Pages security settings at creation

Proposed set — confirm or list exceptions:

1. **Actions → General → Workflow permissions**: "Read repository contents and packages permissions" (read-only default). Explicit `permissions:` in a workflow can still request the write scopes it needs; the sync workflow already declares `contents: write`.
2. Keep **"Allow GitHub Actions to create and approve pull requests" OFF**.
3. **Pages → Build and deployment → Source**: **GitHub Actions** (not "Deploy from a branch").
4. **Security**: Dependabot alerts ON, Dependabot security updates ON, secret scanning ON, push protection ON.
5. **Ruleset on `main`** per D2. Required PR check: the CI `verify` job only; settle the exact check-run name after the first run. Do not require the deploy job on PRs.
6. **Environment `github-pages`**: restrict deployments to `main`. Keep required reviewers OFF initially unless a second approver is available; otherwise a solo maintainer's automated deployment can stall.
7. **No custom domain / CNAME** (charter non-goal).

### D5 — Optional pre-deployment items (select any)

- **H1** — Set `persist-credentials: false` on the checkout in `ci.yml` and `deploy-pages.yml` (the sync job keeps credentials because it must push). Recommended hardening; needs a workflow change and retest.
- **H2** — **LICENSE**: there is no `LICENSE` file today; a public repository without one keeps all rights reserved by default. Decide whether to add MIT (the main repository is MIT), another license, or publish without one. Not a deployment blocker.
- **H3** — Maintainer spot-check of the 30 English release digests before public launch (recommended; see [phase-5.2-audit.md](./phase-5.2-audit.md) §1.3). No code change.
- **H4** — Fix the inaccurate statements noted in §2.1 and §2.2 while implementing the chosen D2 option: `DATA-SYNC-ARCHITECTURE.md` §6 and the README deployment command list (missing `lint`). Recommended; the architecture doc should not claim behavior that does not happen.
- **H5** — Keep Astro at 7.5.4 or bump to 7.5.5 before deployment. 7.5.5 does not fix the SVGO advisories; optional, can be left to Dependabot. Recommend defer.

## 4. Execution after you answer

1. Apply the chosen pre-deployment changes (D2 workflow/ADR, D3 record/ADR, D5 selections), run `npm run check:all`, and commit locally.
2. Create the empty public repository, configure D4, and add `origin` (nothing pushed yet).
3. Push `main` only. Watch `ci.yml` and `deploy-pages.yml` run on GitHub for the first time.
4. Run the live acceptance checklist from [phase-5.2-audit.md](./phase-5.2-audit.md) §7. Then add the ruleset using the actual check-run name, and confirm Dependabot, secret scanning, push protection and environment protection.
5. Report run IDs, URLs, observed results and any remaining open items.

I will pause and ask before anything outside D1–D5 (for example a custom domain, pushing spike branches, merging the SVGO overrides, or writing to the main repository).

## 5. Reply template

```text
D1: A
D2: B
D3: A
D4: confirm all
D5: H1, H3, H4; LICENSE: none / MIT / other
```

"All recommended" is a valid reply.
