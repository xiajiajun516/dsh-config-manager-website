# Phase 5.2 Audit Report — Bilingual Release Summaries & Pre-Deployment Security Audit

> **Status**: Complete (Phase 5.2) — local commit only; **stopped for maintainer review**
> **Date**: `2026-12-29` (Europe/Berlin)
> **Baseline commit**: `ae6b509` (Phase 5.1)
> **Authorized scope**: (1) complete English Changelog index summaries; (2) establish automated bilingual Release summary consistency checks; (3) pre-deployment security audit; (4) this report.
> **Explicitly NOT authorized / not executed**: creating the remote GitHub repository, changing GitHub Pages settings, push, deployment, merging `spike/svgo-overrides-test`, modifying the main repository `dsh-config-manager`, or starting Phase 6. None of these were done.
> **Environment**: Windows · Node `v24.13.0` · npm `11.19.0` · Astro `7.5.4` · TypeScript `5.9.3`.

---

## 1. Bilingual Changelog Review Results

### 1.1 What was wrong before

The Changelog index previously derived each card's summary and key updates automatically from the upstream Release body via `summarizeRelease()`. The upstream notes are bilingual but structured with Chinese bullets and English paragraphs following them, so the **English** index's "Key updates" inherited Chinese bullet items. Examples measured from the synced snapshot: `v0.20.0` had 21 bullet items of which 16 contained Chinese; `v0.15.0` had 126 bullets of which 111 contained Chinese; `v0.19.3` had 2 bullets of which 1 was Chinese. English summaries were also truncated mid-sentence at 240 characters.

### 1.2 What was done

- Added a **separate curated data file** [src/data/release-summaries.json](../src/data/release-summaries.json) (schema version 1) with a `zh-cn` and an `en` digest (`summary` + `highlights`) for **all 30 Releases**. Metadata fields record `source`, `maintenance`, `reviewedAt: 2026-12-29` and `reviewNote`.
- The raw upstream snapshot [src/data/releases.json](../src/data/releases.json) was **not modified** in Phase 5.2; its full bodies remain the only source rendered on the `/<lang>/changelog/<tag>/` detail pages through the existing sanitizer. Digests affect only the index summaries/highlights and localized detail-page meta descriptions.
- `getReleaseDigest()` in [src/lib/github.ts](../src/lib/github.ts) reads the curated locale digest; `summarizeRelease()` is retained only as a dev-time fallback for releases without a curated entry. `ReleaseCard` summary mode and the detail page now call `getReleaseDigest()`.
- 30 entries cover the exact tag list in snapshot order: 30 summaries + **78 highlights per locale** (18 releases have 3 highlights, 12 have 2; both locales have equal counts).
- **Manual review**: DSH read the upstream full Release body for every one of the 30 releases and checked the authored summaries/highlights against it for factual accuracy, preserved technical terms, correct issue/PR/version references and absence of invented claims. Technical terms kept verbatim include `dsh.dataDirs`, `Sync 2.0`, `Sync v2`, `GCM`, `MCP`, `WAL`, `Snapshot`, `dcm audit`, `dcm web`, `dsh-Go`, `latest/`, `objects/`, `GitCode/Gitee/GitLab/Bitbucket/CNB`, `WebDAV/S3/Gist`, `DSH 0.4`, etc. The Chinese digests were authored as concise native technical Chinese matching the English facts; wording differs only by language convention.
- **Data provenance/maintenance documentation**: [docs/RELEASE-SUMMARIES.md](../docs/RELEASE-SUMMARIES.md) (ADR-010) records the schema, separation of raw vs localized data, provenance, manual review requirement, maintenance steps for new Releases, automated checks and limits.
- **Release-page title/description audit** (all 60 detail pages): titles are unique (`<tag> · Changelog · DSH Config Manager` for EN; `<tag> · 更新日志 · DSH Config Manager` for zh-CN), meta descriptions are unique and localized (`<tag>: <curated locale summary>`, ≤160 chars), English descriptions contain no Chinese, Chinese descriptions contain Chinese; 60/60 titles and 60/60 descriptions verified, 0 issues. Index page titles/descriptions also remain localized (the previous smoke checks continue to pass).
- **Index rendering**: English index digest blocks (`.dcm-release__summary` + `.dcm-release__highlights` for all 30 cards) contain **no Chinese characters**; Chinese index digests contain Chinese. Version, publication dates and external GitHub Release links are identical/ordered identically across both locales.

### 1.3 Review limitation (stated explicitly)

The automated checks cannot judge translation quality. The manual review was performed by the DSH agent against the upstream bodies and recorded in `reviewedAt`/`reviewNote`; **no independent human/native-speaker sign-off was obtained within this task**. Recommended before public deployment: a maintainer spot-check of English summaries/highlights (particularly newer releases) or confirmation that the recorded agent review is acceptable. The requirement not to publish unreviewed machine translation is met in the sense that no automatic/MT pipeline generates the digests: they are hand-authored editorial data stored separately and reviewed against the source.

---

## 2. English Summary Completion for All 30 Releases

| Tag | Published | EN summary | EN highlights | zh-CN parity | EN CJK residue |
| --- | --- | --- | ---: | --- | --- |
| v0.20.0 | 2026-12-29 | Curated, reviewed | 3 | 3 | none |
| v0.19.3 | 2026-12-27 | Curated, reviewed | 2 | 2 | none |
| v0.19.2 | 2026-12-27 | Curated, reviewed | 3 | 3 | none |
| v0.19.1 | 2026-12-27 | Curated, reviewed | 2 | 2 | none |
| v0.19.0 | 2026-12-27 | Curated, reviewed | 3 | 3 | none |
| v0.18.1 | 2026-12-26 | Curated, reviewed | 3 | 3 | none |
| v0.18.0 | 2026-12-25 | Curated, reviewed | 3 | 3 | none |
| v0.17.0 | 2026-12-18 | Curated, reviewed | 3 | 3 | none |
| v0.16.0 | 2026-12-15 | Curated, reviewed | 3 | 3 | none |
| v0.15.0 | 2026-12-14 | Curated, reviewed | 3 | 3 | none |
| v0.13.0 | 2026-11-29 | Curated, reviewed | 3 | 3 | none |
| v0.12.0 | 2026-11-21 | Curated, reviewed | 3 | 3 | none |
| v0.11.0 | 2026-11-21 | Curated, reviewed | 3 | 3 | none |
| v0.10.0 | 2026-11-15 | Curated, reviewed | 2 | 2 | none |
| v0.9.0 | 2026-11-14 | Curated, reviewed | 3 | 3 | none |
| v0.8.2 | 2026-11-12 | Curated, reviewed | 2 | 2 | none |
| v0.8.1 | 2026-11-11 | Curated, reviewed | 2 | 2 | none |
| v0.8.0 | 2026-11-10 | Curated, reviewed | 2 | 2 | none |
| v0.7.0 | 2026-11-09 | Curated, reviewed | 3 | 3 | none |
| v0.6.0 | 2026-11-08 | Curated, reviewed | 3 | 3 | none |
| v0.5.0 | 2026-11-08 | Curated, reviewed | 3 | 3 | none |
| v0.4.3 | 2026-11-06 | Curated, reviewed | 2 | 2 | none |
| v0.4.2 | 2026-11-04 | Curated, reviewed | 2 | 2 | none |
| v0.4.1 | 2026-11-04 | Curated, reviewed | 2 | 2 | none |
| v0.4.0 | 2026-11-04 | Curated, reviewed | 3 | 3 | none |
| v0.3.1 | 2026-11-02 | Curated, reviewed | 2 | 2 | none |
| v0.3.0 | 2026-11-01 | Curated, reviewed | 3 | 3 | none |
| v0.2.4 | 2026-11-01 | Curated, reviewed | 2 | 2 | none |
| v0.2.3 | 2026-10-31 | Curated, reviewed | 2 | 2 | none |
| v0.2.2 | 2026-10-30 | Curated, reviewed | 2 | 2 | none |
| **Total** | | **30 / 30** | **78** | **78** | **0** |

Every release keeps its original tag, publication date and GitHub Release URL on both locales; tags/dates/links order is asserted equal across EN and zh-CN by E2E. The English detail-page meta descriptions (`<tag>: <EN summary>`) are free of Chinese; titles follow the exact locale format.

---

## 3. Bilingual Consistency Automated Tests

| Layer | Test | What it enforces |
| --- | --- | --- |
| Unit (`tests/unit/github.test.ts`) | `provides curated bilingual digests for every synced release` | Digest tag list and order exactly equal the 30 tags in `releases.json` (no missing/extra/stale tags); both locales present; summary 10–240 chars; 1–4 highlights per locale of 10–220 chars; **equal highlight counts**; English fields contain **no CJK ideographs or CJK/fullwidth punctuation**; Chinese fields contain Chinese; `getReleaseDigest()` returns the curated value rather than the automatic fallback. |
| Unit (same file) | existing `summarizeRelease` tests | The dev fallback still selects localized summary, extracts highlights, truncates, strips markdown and blocks unsafe markup; full-archive test still verifies 30 entries/order/URLs/sanitized bodies. |
| Unit (`tests/unit/routing.test.ts`) | detail-path helper | Localized `/<lang>/changelog/<tag>/` paths; (from Phase 5.1). |
| E2E (`tests/e2e/site.spec.ts`) | `English index digests contain no Chinese and both locales share releases, dates and links` | Reads the rendered English index: all 30 `.dcm-release__digest` blocks contain no CJK; rendered tag list, `<time datetime>` list and external GitHub Release href list are identical between English and Chinese indexes; Chinese digests contain Chinese. |
| E2E (`tests/e2e/site.spec.ts`) | `release detail page shows full notes, SEO metadata and navigation` / Chinese detail test | Detail page title format and localized meta description; English description has no CJK and contains the curated summary; Chinese description contains Chinese; full upstream body still present (>1,000 chars, `Added` / `新增`). |
| E2E (`tests/e2e/site.spec.ts`) | every release detail page test | 30 index links per locale all return HTTP 200 with page H1, full body container, canonical route and nav (60 pages). |
| CI placement | `npm test` / `npx playwright test` | Unit and Playwright gates run in `ci.yml`, the deploy verification job, and `npm test` in the sync workflow. The sync workflow runs `npm test` before its snapshot commit step, so a new upstream release without both localized digests fails verification and is **not** committed automatically. |

**Results (final run)**: unit **32/32** (6 suites), Playwright **162/162**; see §9 for full gate results. Automated checks verify coverage, residue, parity and structure; they do **not** prove semantic translation quality (manual review recorded in §1.2–1.3).

---

## 4. `npm audit` Latest Result (2026-12-29)

```json
{"info":0,"low":0,"moderate":3,"high":2,"critical":0,"total":5}
```

- `npm audit --omit=dev` returns the **same 5** because `astro@7.5.4` (and its transitive `svgo@4.1.0`) is declared under `dependencies` even though it is used only at build time for this static site.
- **No package changes in Phase 5.2** (only data/docs/tests); the Phase 5.1 lint/Playwright dev dependencies introduced no new advisories. Details are in §5 and [`audit/dependency-security-audit.md`](./dependency-security-audit.md) §8.
- `npm audit`'s only suggested fix is a semver-major **downgrade** to `astro@5.15.9`, which is rejected: it would reintroduce the 13 direct Astro advisories including the critical issue previously resolved by Astro 7.5.4.

---

## 5. SVGO Security Assessment

### 5.1 Where the 2 High + 3 Moderate come from

Single chain, `astro@7.5.4 → svgo@4.1.0`:

| Package | Severity | Installed | Latest fixed version | Issue |
| --- | --- | --- | --- | --- |
| `astro` | Moderate | `7.5.4` | none (only flagged via `svgo`) | transitive only; no direct Astro advisory remains |
| `svgo` | Moderate | `4.1.0` (latest on npm) | none newer | declares `css-select ^6.0.0`, `css-what ^7.0.0` |
| `css-select` | **High** | `6.0.0` | `7.0.0` | selector parsing/matching; UI/ReDoS-class advisories via `css-what`/`domutils` |
| `css-what` | Moderate | `7.0.0` | `8.1.0` | raw CSS structural delimiters re-emitted (scope-escape / CSS injection in consumers), deeply nested selectors exhaust the call stack |
| `domutils` | **High** | `3.2.2` | `4.1.2` | excessive CPU / quadratic time / stack overflow on deeply nested/wide documents (removeSubsets, find/findAll, text extraction, etc.) |

All five are denial-of-service / selector-parsing risks in the SVG optimization toolchain, reachable only when `svgo` parses selectors of SVG content (e.g., `<style>` blocks). None of these packages is shipped to visitors.

### 5.2 Upstream progress (verified read-only on 2026-12-29)

- `npm view svgo version dependencies`: **4.1.0** is still the latest published version, with `css-select: ^6.0.0` and `css-what: ^7.0.0` unchanged.
- `npm view astro version`: **7.5.4** is still current; it still depends on `svgo: ^4.1.0`.
- `svg/svgo#2349` ("Update css-select to v7…") is **open**, status **Backlog**, updated `2026-12-29T07:59Z`, 21 👍 reactions.
- PR `svg/svgo#2357` ("fix: upgrade css-select to v7 and css-what to v8.1") is **open, not merged**, `mergeable_state: clean` (created 2026-12-14, updated `2026-12-29T07:52Z`; 3 files, +65/−51). The PR says svgo uses only `is`, `selectAll`, `selectOne` from css-select and `parse` from css-what, and reports its fork CI on Node 20/22/24 + bundle/regression tests. **No release containing the fix exists yet.**

### 5.3 `spike/svgo-overrides-test` status

- Branch head `3dfb461` is **unchanged and unmerged**; `main` is at `ae6b509` (Phase 5.1) before this report's commit. Diff is limited to `package.json` (+9 lines of `overrides`) and `package-lock.json` (132 lines); package entry count stays 375; overrides force `svgo → css-select@7.0.0`, `css-what@8.1.0`, `css-select → domutils@4.1.2`.
- Phase 5 independent verification (recorded in [phase-5-audit.md](./phase-5-audit.md) §E) remains: temporary copy `npm install`/`npm audit` → 0 advisories; unit tests/typecheck/build/smoke pass; `svgo.optimize()` on 22 real SVGs and nested selectors pass. It still crosses svgo's declared major ranges and is not a long-term solution.
- **Not merged** per maintainer decision; no changes made in Phase 5.2.

### 5.4 Does the current build use the affected functionality?

No evidence that it does:

- `astro.config.mjs` does **not** enable `experimental.svgOptimizer`; the site's SVGs are under `public/` and are referenced as static URLs (not imported/processed through Astro's SVG component optimizer).
- Repository grep of `node_modules/astro/dist` shows `svgo` only in the lazy `svgoOptimizer` entrypoint and the SVG-component pipeline (`parseSvg` / `makeSvgComponent` / `parseSvgComponentData`); no default invocation in the site build.
- The Phase 5.1 build/smoke (`node scripts/check-dist-smoke.mjs`) and `npm run build` do not execute svgo; the deployed artifact is static HTML/CSS/JS/Pagefind and contains no `svgo`/`css-select`/`domutils` code.
- The affected APIs (CSS selector parsing/dom traversal) would require untrusted SVG/CSS input; website SVG assets are repository-owned static files.

**Conclusion**: these are **build-toolchain advisories with no current runtime or build-path exposure**, but they remain real package vulnerabilities visible to scanners and will appear in Dependabot. Reachability is not a substitute for a dependency fix.

### 5.5 Safe options without cross-major overrides

| Option | Assessment |
| --- | --- |
| **A. Wait for upstream `svgo` release (preferred)** | PR #2357 is open and mergeable; when `svgo` publishes a release with `css-select@^7`/`css-what@^8.1` (and Astro's range `^4.1.0` resolves it), upgrade and re-run full checks. No override, no range violation. Re-check immediately before Phase 6 deployment. |
| **B. Move Astro to devDependencies to make `npm audit --omit=dev` zero** | Not recommended as a "fix": full `npm audit` still reports 5; `astro` is the build tool of a static site so classification could be argued, but this changes dependency classification without removing vulnerable code and could mask alerts. |
| **C. Remove/replace `svgo`** | Not feasible cleanly: it is a transitive dependency of `astro@7.5.4`; removing it would require patching/forking Astro or bypassing the official package, with higher maintenance/supply-chain risk. |
| **D. Documented residual-risk exception** | Defensible for Phase 6 deployment only because the chain is not invoked by the current build and no untrusted SVG/CSS is processed; requires an explicit maintainer decision, a recorded exception, commitment not to enable `experimental.svgOptimizer` while unresolved, and re-audit/monitoring (Dependabot alerts on). Not a silent waiver. |
| **E. Temporary override (`spike/svgo-overrides-test`)** | Only tested way to reach audit 0 today; crosses major versions; requires explicit maintainer approval, ADR/change record, removal condition after upstream release, and full CI re-run on the merged tree. **Not approved in Phase 5.2; not merged.** |

**Recommendation for Phase 6 risk handling**: Do not merge the override now. Before the first deployment, re-check `npm view svgo version` / `npm view astro version` and PR #2357; if a fixed release exists, upgrade and re-audit (preferred). If none exists and deployment proceeds, the maintainer must choose and record either (D) residual-risk exception with the reachability evidence and a commitment not to enable SVG optimization, or (E) temporary override after re-verification. Also note the current deploy workflow does **not** run `npm audit`, so this decision cannot be silently skipped by CI — it must be documented in the Phase 6 pre-deploy audit.

---

## 6. GitHub Actions & Pre-Deployment Security Audit

| Area | Observed state (verified) | Assessment / action |
| --- | --- | --- |
| **Workflow permissions** | `ci.yml`: top-level `contents: read`. `deploy-pages.yml`: top-level `contents: read`; `deploy` job declares only `pages: write` + `id-token: write`. `sync-releases.yml`: top-level `contents: write` (needed to commit snapshots), single job. No `write-all`, no `pull_request_target`. | ✅ Least privilege for verify jobs and deployment separation. `sync-releases.yml` has repo-wide `contents: write` for its single job (required for push); acceptable. |
| **Actions pinned to full SHAs** | Every `uses:` is pinned to a 40-char commit SHA: `actions/checkout@11d5960a…` (v4.4.0), `actions/setup-node@49933ea5…` (v4.4.0), `actions/upload-pages-artifact@56afc609…` (v3.0.1), `actions/deploy-pages@d6db9016…` (v4.0.5). `check-ci-gates.mjs` rejects unpinned refs (ST-37), stress 39/39. | ✅ Good. Dependabot github-actions updates will propose SHA bumps; review before merging. |
| **Workflow triggers** | `ci.yml`: `push` main, `pull_request` main, `workflow_dispatch`. `deploy-pages.yml`: `push` main, `workflow_dispatch`. `sync-releases.yml`: daily `cron 0 2 * * *` UTC, `workflow_dispatch`. No `pull_request_target`; PR workflows get read-only token and no repository secrets. | ✅ Safe triggers. `ci.yml` and `deploy-pages.yml` both run on `push main` (duplicate checks; operational cost only). `workflow_dispatch` requires write access. |
| **Deploy job isolation** | `deploy` job `needs: verify-and-build` and carries pages/id-token write; `verify-and-build` builds/tests and uploads artifact but has only contents read. `environment: github-pages`. | ✅ Structurally gated. At repo creation, configure the `github-pages` environment protection (deployment branches / required reviewers if desired) and branch protection. |
| **Pages deployment dependency** | `deploy` depends on `verify-and-build`; verification includes governance, all 8 guards, stress, lint, typecheck, unit tests, build, smoke, Playwright install + link check + Playwright suite. `deploy-pages` action is SHA-pinned. | ✅ No deploy on failing gates. **Not remotely verified** (repo absent). Note: `npm audit`/SVGO decision is not a CI gate — must be a manual pre-deploy gate. |
| **Dependabot configuration** | `.github/dependabot.yml`: weekly `npm` + `github-actions`, directory `/`, open PR limit 5, labels dependencies / ci. | ✅ Config present. Dependabot **alerts / security updates / secret scanning / push protection** are repository settings, not in this file; enable them when creating the public repo. |
| **npm dependency risk** | 5 advisories (2 High/3 Moderate) in `astro → svgo` chain; no new advisories from lint/Playwright dev deps; no `npm audit fix --force`; lockfile committed; `npm ci` used in all workflows. | ⚠️ Residual risk; handled per §4–5. `npm audit --omit=dev` shows same 5 (Astro declared as dependency), so `--omit=dev` does not clear them. |
| **Release data sync permissions** | `sync-releases.yml`: only `GET /repos/xiajiajun516/dsh-config-manager` + releases; writes only `src/data/github.json` and `src/data/releases.json`; commits only if changed; runs `npm test` (including digest coverage) + lint + truthfulness/boundary guards + build + smoke before commit; `git push` on default branch. | ✅ Data scope tight. ⚠️ Direct push will be rejected if branch protection requires PRs — decide before enabling protection (allow the Actions bot or convert to PR flow). New upstream releases without localized digests now fail `npm test` and are not committed automatically (intended). |
| **GitHub Token usage** | Only `${{ secrets.GITHUB_TOKEN }}` in the sync step; no PATs, no long-lived tokens in repo. Script sends it only as `Authorization: Bearer` to api.github.com; no token logging (source inspected; token lines only build headers). | ✅ Least privilege approach. Recommend `persist-credentials: false` on checkout in `ci.yml` and `deploy-pages.yml` verify jobs (sync job needs credentials to push) as hardening; not blocking. |
| **Secrets in repository** | Tracked-file regex scan for `ghp_…`, `github_pat_…`, `AKIA…`, private keys, `npm_…` returned no matches; no `.env*`, key or credential files tracked; `.gitignore` excludes `.env*`, `node_modules`, build/test artifacts. GitHub website repo query returns 404 (not created). | ✅ Clean. Keep secret scanning/push protection on after creating the public repo. |
| **Static build output** | `node scripts/check-dist-smoke.mjs`: 126/126 HTML pages, no external scripts/styles/images, no iframe/object/embed, no inline `on*=` attributes, no `javascript:`/`vbscript:`/`data:text/html:` URLs, no `.map` files or `sourceMappingURL`; 124/124 localized sitemap URLs; 5,431 local refs; 23/23 HTTP 200; Pagefind 2 languages. | ✅ Pass. Output has no server runtime and no third-party client requests (Playwright performance test asserts zero third-party requests). |
| **SEO & sitemap** | Extended smoke checks canonical URL exactness, hreflang trio (`zh-CN`, `en`, `x-default`), OG/Twitter absolute URLs, title/description uniqueness, OG 1200×630, JSON-LD, robots.txt sitemap URL, sitemap set equality, release detail completeness. | ✅ Pass. After first deploy, re-verify live sitemap/canonical/hreflang/OG. |
| **404 page** | Custom `404.html` built and returned with HTTP 404 by the E2E server; Playwright verifies bilingual 404 content and links to both home pages. | ✅ Pass. GitHub Pages serves `dist/404.html` as custom 404. Optionally add a `noindex` meta later (not required). |
| **Bilingual page completeness** | 62 EN + 62 zh-CN HTML pages (+ root + 404); bilingual parity guard passes; all release digests localized and parity-tested; UI dictionary keys symmetric; `hreflang` verified on every localized page. | ✅ Pass. |

### 6.1 Issues that must be handled before public repository / first deployment

1. **Repository settings (must be configured at creation, not in code)**: use the intended public repo `xiajiajun516/dsh-config-manager-website`; set **Actions default workflow permissions to read-only** (workflows already declare explicit permissions); enable **Pages source = GitHub Actions**; enable **Dependabot alerts + security updates**, **secret scanning + push protection**; protect `main` (required status checks: CI / verify-and-build; restrict direct pushes) and protect the `github-pages` environment. Until these are set, the public repo would be live with defaults that may be broader or unprotected.
2. **Resolve branch-protection vs sync-workflow conflict**: `sync-releases.yml` pushes directly to `main`. If branch protection blocks direct pushes, the scheduled sync will fail. Decide before enabling protection: allow the GitHub Actions bot, or change the workflow to open a PR (documented alternative in DATA-SYNC-ARCHITECTURE / RELEASE-POLICY).
3. **SVGO / dependency risk decision before first deploy**: 2 High + 3 Moderate remain. The deploy verification does not check `npm audit`; the maintainer must record an explicit decision per §5.5 before deployment (preferred: wait for upstream fix; else documented exception or approved temporary override). This is a **deployment** blocker rather than a repo-creation blocker, but must not be left silent.
4. **No secrets in the pushed commit**: tracked-file scan is clean; do not add tokens/`.env` files; keep `.gitignore` intact. (The first push should be limited to repository content; no local secrets.)
5. **Actions/checkout credential persistence (hardening, recommended)**: set `persist-credentials: false` on checkout in `ci.yml` and `deploy-pages.yml` verify jobs (the sync job needs credentials to push). Not a blocker.
6. **External link checks in the deploy verification** depend on live network/GitHub; transient failures/rate limits will block deployment (retries exist, no allowlist). Monitor the first CI runs; decide whether to keep this as a hard deploy gate or restrict it if GitHub throttles CI egress.
7. **No remote repository exists yet**; GitHub API check for `xiajiajun516/dsh-config-manager-website` returns 404. Nothing in workflows has executed on GitHub; all CI/deploy/sync claims are validated locally/structurally only.

**Bottom line**: no leaked secret, no unpinned action, no over-broad deploy permission, no missing 404/bilingual/SEO gate was found in the repository files. The items above are repository-setting/decision prerequisites rather than code defects; they must be closed during Phase 6 setup before announcing the public site.

---

## 7. Phase 6 Readiness Assessment (Preparation Only — NOT Executed)

| Item | Proposed plan / status |
| --- | --- |
| **GitHub repository name** | `xiajiajun516/dsh-config-manager-website` (matches `astro.config.mjs` `base: '/dsh-config-manager-website'` and `robots.txt`/sitemap URLs). **Not created yet** (API 404). |
| **Visibility** | Public repository (required for free GitHub Pages on the standard plan; all content is already intended to be public). No secret content in the repo (verified). |
| **Branch model** | `main` is the single deployable branch; pushes trigger CI + Pages deploy; scheduled release sync also targets `main`. Protect `main` with required checks (CI `verify` + deploy `verify-and-build`); if protection is enabled, resolve the sync push policy first (§6.1 item 2). |
| **Pages build & publish** | GitHub Actions source (not branch/Jekyll): `deploy-pages.yml` builds `dist`, uploads Pages artifact (`actions/upload-pages-artifact@v3.0.1` SHA), and deploys with `actions/deploy-pages@v4.0.5` SHA in the `github-pages` environment. Site/base/trailing-slash already correct; no custom domain/CNAME. |
| **Workflow dependencies** | (1) `ci.yml` on push/PR main + dispatch (governance, guards, stress, lint, typecheck, unit, build, smoke, links, Playwright); (2) `deploy-pages.yml` verify-and-build then deploy; (3) `sync-releases.yml` daily 02:00 UTC + dispatch, `contents: write`, commits `src/data/{github,releases}.json`; new releases without localized digests fail `npm test` before commit. Dependabot config active once repo exists. |
| **First deployment steps (after explicit approval)** | 1. Confirm SVGO risk decision & sync/branch-protection policy. 2. Create the public repository (empty, no auto-generated README/license so the existing history is pushed cleanly) and configure settings from §6.1. 3. Add/verify remote, push `main` (working tree clean, local-only commit). 4. Confirm `ci.yml` passes and `deploy-pages.yml` verify-and-build succeeds. 5. Watch the `deploy` job publish to `https://xiajiajun516.github.io/dsh-config-manager-website/`. 6. Run the acceptance checklist below. 7. Enable/verify Dependabot, protections, and optionally run `sync-releases.yml` via `workflow_dispatch` once. |
| **Post-deploy acceptance checklist** | `https://xiajiajun516.github.io/dsh-config-manager-website/` → `/` redirects per browser language; `/zh-cn/`, `/en/` return 200; `/en/features/`, `/en/docs/quick-start/`, `/en/developers/architecture-overview/`, `/en/changelog/`, `/en/community/` 200; a release detail page (`/en/changelog/v0.20.0/`, `/zh-cn/changelog/v0.15.0/`) 200 and full body; sitemap-index/sitemap-0 (124 localized), robots.txt, favicon, og-cover, Pagefind JS load; unknown path returns custom 404 with HTTP 404; root language detection + manual language switch persistence; theme system/light/dark; search modal returns localized results incl. release content; no console errors or mixed content; canonical/hreflang/OG tags present on live pages; external links pass; mobile viewport no overflow; all Actions jobs green; branch/environment protections and Dependabot/secret scanning active; first scheduled sync/dry run matches reviewed snapshots (no unexpected digest failure). |
| **Rollback plan** | Keep GitHub Pages deployment history; on a broken deployment or content regression: (1) revert the offending commit on `main` with `git revert <sha>` (no force push) and push → CI + verify-and-build + deploy rerun; (2) if the issue is workflow-only, revert the workflow change and let the previous known-good commit deploy; (3) verify the live site again against the acceptance list; (4) record root cause and add a regression check. Do not reset/rebase shared history. If the Pages environment itself is misconfigured, fix environment/source settings; previous artifacts remain in deployment history. |
| **Pre-publication security conditions** | Repository settings (§6.1 items 1–2) applied before/at creation; SVGO decision recorded before first deploy; no secrets in pushed history; actions remain SHA-pinned; least-privilege permissions kept; Dependabot/security alerts/secret scanning enabled; `main` + environment protections on; external-link gate monitored; `persist-credentials: false` hardening recommended; release digests reviewed before new releases are published (enforced by tests). |

---

## 8. Unresolved Issues & Risks

1. **SVGO advisory chain (2 High + 3 Moderate)** remains unresolved upstream; no fix release as of 2026-12-29. Requires a documented maintainer decision before first deployment (preferred: wait for upstream `svgo` release). Branch `spike/svgo-overrides-test` stays unmerged. The deploy workflow does not run `npm audit`.
2. **English digest human review**: 30 English summaries/highlights were authored and reviewed by DSH against the upstream bodies; no independent human/native-speaker proofreading was performed. Automated checks only verify coverage/no Chinese/parity/structure. A maintainer spot-check before public launch is recommended.
3. **No remote repository / Pages / Actions execution yet**: all workflow, Pages and Dependabot behaviors are verified locally/structurally only; first remote run is Phase 6.
4. **Repository settings** (default workflow permissions read-only, branch protection, environment protection, Dependabot security updates, secret scanning/push protection) are outside the repo files and must be configured during Phase 6 creation.
5. **Sync workflow push vs branch protection**: direct push may conflict with branch protection; choose policy before enforcing protection.
6. **External link check is a network-dependent deploy gate**: transient failures/rate limiting may block deployments; retry logic exists but no allowlist is in place.
7. **`persist-credentials` default on checkout**: hardening opportunity for verify jobs (sync needs credentials). Not a blocker.
8. **Digest staleness if an upstream release body is edited under an existing tag**: sync updates `releases.json` but cannot detect stale prose; reviewers should check digest diffs on such updates (documented in `docs/RELEASE-SUMMARIES.md`).
9. **Manual/semantic QA limits**: automated axe/keyboard/WCAG checks remain non-certifying (from Phase 5); no screen-reader/real-device/200% zoom testing.
10. **Main repository concurrency**: the main repo was earlier modified by a separate session; at final Phase 5.2 checks it was clean/read-only (`HEAD 75336659` observed, no website writes). Boundary guard passes with the refreshed baseline; no action needed from this task.

---

## 9. Full Test Results (Final Verification)

Final `npm run check:all` on the Phase 5.2 tree (exit code 0):

| Check | Command | Result |
| --- | --- | --- |
| Governance | `node scripts/check-governance.mjs` | PASS — 7/7; all required files/links resolve |
| Guards | `npm run check:guards` | PASS — 8/8 (boundary guard sees clean main repo) |
| Stress | `npm run check:stress` | PASS — 39/39 |
| Lint (G3) | `npm run lint` | PASS — 0 errors/warnings (`--max-warnings=0`) |
| Typecheck | `npm run typecheck` | PASS — 58 files, 0 errors / 0 warnings / 0 hints |
| Unit tests | `npm test` | PASS — **32/32** tests, 6 suites (includes new curated-digest checks) |
| Build + Pagefind | `npm run build` | PASS — 126 HTML pages; Pagefind 2 languages / 124 pages / **26,423 words** |
| Distribution smoke | `node scripts/check-dist-smoke.mjs` | PASS — 126/126 pages, 124/124 localized sitemap URLs, 5,431 refs, 23/23 HTTP 200, 0 errors |
| Playwright / axe / responsive / keyboard / performance | `npx playwright test` | PASS — **162/162** tests (includes English no-CJK digest check, cross-locale tag/date/link parity, localized meta descriptions) |
| External links | `npm run check:links` | PASS — 126 pages, 180 unique links, 180 passed, 0 failed, 0 third-party subresources |

Supplementary SEO checks on the 60 release detail pages (all 30 tags × EN/zh-CN): 60 unique titles, 60 unique descriptions, 0 issues; EN descriptions contain no CJK, zh-CN descriptions contain Chinese; every detail page keeps the full sanitized body. English index digest blocks contain 0 CJK characters across all 30 releases.

---

## 10. Final Recommendation on Entering Phase 6

**Recommendation: the project is technically ready to enter Phase 6 preparation, conditional on explicit maintainer decisions before any public creation/deployment.**

- The codebase, bilingual content, digests, tests, build output, SEO/sitemap, 404 page, Actions SHA pinning, deploy job isolation and Dependabot configuration all pass the audit.
- Conditions to satisfy **at/before** Phase 6 execution:
  1. Maintainer records the SVGO / dependency-risk decision (prefer waiting for upstream `svgo` fix; otherwise documented exception or approved temporary override) before the first deployment.
  2. Configure the repository settings from §6.1 at creation (read-only default workflow permissions, Pages source GitHub Actions, branch protection, `github-pages` environment protection, Dependabot alerts/security updates, secret scanning/push protection) and resolve the sync-workflow vs branch-protection policy.
  3. Optionally apply the `persist-credentials: false` hardening and a maintainer spot-check of the curated English release digests.
  4. Explicitly authorize Phase 6 before creating the remote repository, pushing, or deploying.

**Phase 6 has not been started**: no remote GitHub repository was created, no GitHub Pages setting changed, no push/deploy was performed, the main repository was not modified, and `spike/svgo-overrides-test` remains untouched/unmerged. This report is the stop point awaiting maintainer review.
