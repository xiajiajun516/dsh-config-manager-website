# Dependency Security Audit (`npm audit` — Astro 7.5.4 & `svgo` Investigation)

> **Audit Date**: `2026-12-29` (Updated in Phase 4D after integrating `astro@7.5.4` + completing `spike/svgo-overrides-test`)
> **Main Branch Stack**: `astro@7.5.4`, `@astrojs/sitemap@3.7.8`, `@astrojs/check@0.9.12`, `pagefind@1.6.0`, `typescript@5.9.3` (278 audited packages)
> **Policy**: Zero `npm audit fix --force`, zero unverified dependency overrides on `main`, zero Critical/High left unreviewed prior to Phase 6 deployment.

---

## 1. Security Remediation Timeline

| Stage | `astro` Version | Critical | High | Moderate | Low | Total | Notes |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Phase 4B–4C baseline (`main` prior to `1e00670`) | `5.18.2` | 1 | 5 | 2 | 1 | **9** | 13 direct Astro advisories + `sharp` (3H), nested `zod@3.25.76` (H), `zod-to-ts` (H), `esbuild` (L), plus `svgo` chain |
| **Phase 4D current (`main` at `d875fc4`)** | **`7.5.4`** | **0** | **2** | **3** | **0** | **5** | **All 13 direct Astro advisories, `sharp`, `zod` v3, `zod-to-ts`, and `esbuild` RESOLVED.** Residual 5 trace exclusively to `svgo@4.1.0` |
| Isolated spike (`spike/svgo-overrides-test`, `3dfb461`) | `7.5.4` + scoped overrides | **0** | **0** | **0** | **0** | **0** | Empirically verified — NOT merged to `main` pending user approval |

---

## 2. Resolved Advisories (Eliminated by `astro@7.5.4` Integration)

| Package | Former Severity | Direct / Transitive | Key Resolved Advisories | How Resolved |
| --- | --- | --- | --- | --- |
| `astro` (13 advisories) | Critical / High / Moderate / Low | Direct | `GHSA-26w7-cxv4-gfx2` (AVIF RCE), `GHSA-2pvr-wf23-7pc7` (SSRF), `GHSA-8hv8-536x-4wqp` (slot XSS), plus 10 moderate/low XSS/base-path/server-island advisories | Upgraded `astro@5.18.2 → 7.5.4` (ADR-001 amended) |
| `sharp` | High | Transitive (`astro`) | `GHSA-f88m-g3jw-g9cj` (libvips), `GHSA-rgj7-g3m4-5g8c` (libheif), `GHSA-wq5f-xc86-pv6w` (librsvg) | Upgraded to `sharp@0.35.6` |
| `zod` (nested `3.25.76`) | High | Transitive (`astro`) | `GHSA-mrhx-c7xc-m3w5` | Removed nested Zod v3; hoisted `zod@4.6.7` only |
| `zod-to-ts` | High | Transitive (`astro`) | Propagated from `zod` v3 | Removed |
| `esbuild` | Low | Transitive (`vite`/`astro`) | `GHSA-g7r4-m6w7-qqqr` (Windows dev-server file read) | Replaced by Vite 8 / Rolldown (`1.5.1`) |

---

## 3. Residual Advisories on `main` (`astro@7.5.4` — 5 Total)

Every remaining advisory originates from **one single transitive chain**:

```text
astro@7.5.4 (moderate, direct)
└── svgo@4.1.0 (moderate, transitive — latest published on npm)
    ├── css-select@6.0.0 (high, transitive — svgo pins ^6.0.0)
    │   ├── css-what@7.0.0 (moderate, deduped)
    │   └── domutils@3.2.2 (high, transitive)
    └── css-what@7.0.0 (moderate, transitive — svgo pins ^7.0.0)
```

| # | Package | Severity | Installed | Advisories | Patched Version on npm | Reachability on Our Static Site |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | `domutils` | **High** | `3.2.2` | `GHSA-42h4-gpjh-8xhf` (H), `GHSA-67qx-9g9r-35qr` (H), plus 4 moderate (`GHSA-qx47-vpjg-465w`, `GHSA-f3vc-4w2g-4762`, `GHSA-5pwf-qwq7-cwxj`, `GHSA-pvqx-4ghw-x6gp`) | `4.1.2` | Build-time only on trusted repo-owned SVGs; zero runtime presence in `dist/` |
| 2 | `css-select` | **High** | `6.0.0` | Propagated via `css-what` and `domutils` | `7.0.0` | Build-time only on trusted repo-owned SVGs |
| 3 | `css-what` | Moderate | `7.0.0` | `GHSA-4x64-245j-54h4`, `GHSA-2xp8-p559-r942`, `GHSA-9j36-46c5-8qff` | `8.1.0` | Build-time only on trusted repo-owned SVGs |
| 4 | `svgo` | Moderate | `4.1.0` | Propagated via `css-select` and `css-what` | *(none newer)* | Build-time only; tracked upstream in `svg/svgo#2349` |
| 5 | `astro` | Moderate | `7.5.4` | Propagated via `svgo` only | *(awaiting `svgo`)* | No direct Astro advisories remain |

*(Note: `npm audit` suggests downgrading `astro` to `5.15.9` with `isSemVerMajor: true`. Do **NOT** apply this — it reintroduces all 13 direct Astro advisories including the critical AVIF RCE.)*

---

## 4. Upstream Investigation & `spike/svgo-overrides-test` Results

### 4.1 Upstream Status (`svgo`, `css-select`, `css-what`, `domutils`)
- **`svgo@4.1.0`** is the latest published version on npm and declares `"css-select": "^6.0.0"`, `"css-what": "^7.0.0"`.
- Upstream tracking issue: **`svg/svgo#2349`** (*"Update css-select to v7"*). No patched `svgo@4.x` / `5.x` release is published yet.
- **`css-select@7.0.0`** introduces major-version updates to its own tree (`boolbase@^2.0.0`, `css-what@^8.0.0`, `domhandler@^6.0.1`, `domutils@^4.0.2`, `nth-check@^3.0.1`).

### 4.2 Empirical Override Spike (`spike/svgo-overrides-test`, commit `3dfb461`)
Scoped overrides tested in isolation (never merged to `main`, never using `npm audit fix --force`):

```json
"overrides": {
  "svgo": {
    "css-select": "^7.0.0",
    "css-what": "^8.1.0"
  },
  "css-select": {
    "domutils": "^4.1.2"
  }
}
```

Verified results on `spike/svgo-overrides-test`:
- `npm install`: exited `0` (`added 1, removed 1, changed 8, audited 278 packages`).
- `npm ls svgo css-select css-what domutils`: resolved cleanly to `svgo@4.1.0 → css-select@7.0.0 → css-what@8.1.0 + domutils@4.1.2`.
- `npm audit --json`: **`{"info":0,"low":0,"moderate":0,"high":0,"critical":0,"total":0}`**.
- **Direct `svgo.optimize()` compatibility test** (`multipass: true`, `preset-default`, `inlineStyles`, `minifyStyles`, `convertStyleToAttrs`, `removeAttrs`):
  - `public/favicon.svg`: `1025 → 857 B` (OK)
  - `public/images/brand-icon.svg`: `1025 → 857 B` (OK)
  - `public/images/diagrams/how-it-works-en-light.svg`: `12118 → 11216 B` (OK)
  - `public/images/community/star-history-light.svg`: `11352 → 8309 B` (OK)
  - `public/images/community/contributors-light.svg`: `70561 → 70428 B` (OK)
  - Synthetic selector SVGs (`.a > path[fill="#000"]`, `g:is(.x, .y) > rect:not(.skip)`): parsed and inlined accurately (OK).
- `npm run typecheck`: 44 files, `0 errors / 0 warnings / 0 hints`.
- `npm test`: `18/18` passed (`279.6 ms`).
- `npm run build`: 64 pages in `1.12s`, Pagefind 62 pages / 6,943 words (`0.095s`).
- `node scripts/check-dist-smoke.mjs`: 64 pages, 3,277 refs, 17/17 HTTP 200, 0 errors.

---

## 5. Phase 5 / Pre-Phase-6 Recommendation

1. **Keep `main` override-free during Phase 4D–5** until the maintainer explicitly approves merging `spike/svgo-overrides-test` (`3dfb461`) or an upstream `svgo` release lands.
2. **Before Phase 6 deployment**, choose one of:
   - **Option 1 (Preferred if released)**: Upgrade `astro` / `svgo` once `svg/svgo#2349` ships in a published `svgo` release.
   - **Option 2 (Verified ready today)**: Merge `spike/svgo-overrides-test` (`3dfb461`) to reach **0 Critical / 0 High / 0 Moderate / 0 Low** immediately, with a follow-up note to remove the scoped `overrides` block once `svgo` publishes its native `css-select@7` bump.

---

## 6. Phase 5 Addendum (`2026-12-29`)

> **Maintainer decisions recorded**: `spike/svgo-overrides-test` stays unmerged until upstream `svgo` ships the fix (re-audit before Phase 6); Playwright + axe-core dev dependencies were approved after compatibility/security review.

- **Dependencies added (dev-only, ADR-007)**: `@playwright/test@1.66.1` (Node `>=20`), `@axe-core/playwright@4.14.1` (Node `>=22.12.0`, peer `playwright-core >=1.0.0`), `playwright-core@1.66.1`, `axe-core@4.14.1`. `npm audit` before and after adding them is unchanged: **0 Critical / 2 High / 3 Moderate / 0 Low (5 total)**, all still traced to the single `astro@7.5.4 → svgo@4.1.0` chain; no new advisories are attributable to the test tooling. No runtime dependency was added or changed.
- **SVGO spike branch**: `spike/svgo-overrides-test` (`3dfb461`) remains **unmerged** and untouched; it still holds the verified zero-audit override experiment. Upstream status at audit time: `svgo@4.1.0` is still the latest release (declares `css-select@^6.0.0`, `css-what@^7.0.0`); `svg/svgo#2349` is open; PR `svg/svgo#2357` (css-select v7 + css-what 8.1) is open and unmerged. Re-audit required before Phase 6.
- **New security controls**: every GitHub Action is pinned to a full 40-character commit SHA; `pages: write` / `id-token: write` are scoped to the deploy job only; `check-ci-gates.mjs` enforces both with stress cases ST-37/ST-38; `.github/dependabot.yml` now covers weekly `npm` and `github-actions` updates (remote activation pending Phase 6).
- **Residual risk statement**: the Phase 5 checks confirm that the vulnerable `svgo` chain is not invoked by the current website build path (the site does not enable `experimental.svgOptimizer` and serves static images from `public/`), but this is a reachability mitigation, not a dependency fix. Phase 6 must not start until the maintainer re-reviews the 2 High + 3 Moderate findings (upstream upgrade preferred, or an explicitly approved temporary override).

---

## 7. Phase 5.1 Addendum (`2026-12-29`)

- **G3 lint toolchain added (dev-only, ADR-009)**: `eslint@10.17.0`, `@eslint/js@10.0.1`, `typescript-eslint@8.79.0`, `eslint-plugin-astro@1.7.0` (with `astro-eslint-parser@1.4.0`) and `globals@17.15.1`. Version review: ESLint 10.17.0 requires Node `^20.19.0 || ^22.13.0 || >=24` and `@eslint/js@10.0.1` peers with ESLint `^10`; `typescript-eslint@8.79.0` supports ESLint `^8.57.0 || ^9.0.0 || ^10.0.0` and TypeScript `>=4.8.4 <6.1.0` (project uses `5.9.3`); `eslint-plugin-astro@3.2.3` and its 2.x line would require Node `^22.22.3 || ^24.16.0 || >=26.3.0`, outside the project's supported `>=24.0.0` range and the local `24.13.0`, so `eslint-plugin-astro@1.7.0` (Node `^18.18.0 || ^20.9.0 || >=21.1.0`, peer `eslint >=8.57.0`) was selected and verified against ESLint 10.17.0. `npm audit` before and after the install is unchanged: **0 Critical / 2 High / 3 Moderate / 0 Low (5 total)**, all still the `astro@7.5.4 → svgo@4.1.0` chain; the lint tooling introduced no new advisories. No runtime dependency changed.
- **Changelog split (ADR-008)**: static index + per-release detail pages added with **zero new dependencies**; the existing sanitizer and content parser are reused.
- **SVGO spike branch**: still **unmerged** and untouched; re-audit remains required before Phase 6.

---

## 8. Phase 5.2 Addendum (`2026-12-29`)

- **No dependency changes**: Phase 5.2 adds only the site-localized data file `src/data/release-summaries.json` and documentation/tests; `package.json` / `package-lock.json` are unchanged. `npm audit --json` remains **0 Critical / 2 High / 3 Moderate / 0 Low (5 total)**; `npm audit --omit=dev` reports the same 5 because `astro@7.5.4` (with its `svgo` chain) is declared under `dependencies` even though it is build-time-only for this static site.
- **Residual chain**: `astro@7.5.4` (moderate) → `svgo@4.1.0` (moderate, latest published) → `css-select@6.0.0` (high) + `css-what@7.0.0` (moderate) / `domutils@3.2.2` (high). `npm audit`'s suggested "fix" is a major downgrade to `astro@5.15.9`, which is forbidden (reintroduces the 13 direct Astro advisories including the critical issue).
- **Upstream status (2026-12-29)**: `svgo@4.1.0` is still the latest npm release and still declares `css-select@^6.0.0` / `css-what@^7.0.0`; `svg/svgo#2349` remains open (Backlog); PR `svg/svgo#2357` (`css-select` v7 + `css-what` 8.1) remains open, unmerged, `mergeable_state: clean` (updated 2026-12-29T07:52Z). `astro@7.5.4` is the latest npm release and still depends on `svgo@^4.1.0`.
- **`spike/svgo-overrides-test` (`3dfb461`)**: still unmerged and unchanged (`package.json` +9 override lines; `package-lock.json` 132 lines changed). It is the only tested zero-audit path today but crosses major versions and remains held for re-evaluation before Phase 6.
- **Current build reachability**: `astro.config.mjs` does not enable `experimental.svgOptimizer`, the site's SVGs live under `public/` and are referenced as static URLs, and Astro only lazy-loads `svgo` inside its SVG-component optimizer entrypoint. The vulnerable chain is therefore not exercised by the current build or shipped runtime. This is a reachability mitigation, not a dependency fix.
- **Phase 6 handling**: re-check upstream releases before the first deploy; prefer upgrading Astro/svgo once fixed; otherwise the maintainer must explicitly decide between a documented residual-risk exception (supported by the reachability evidence) or approving the previously tested temporary override with removal conditions. Do not enable `experimental.svgOptimizer` while the unresolved advisories remain. The current deploy workflow does not run `npm audit`; a deployment go/no-go audit decision must therefore be recorded manually before Phase 6.

---

## 9. Phase 6 Addendum (`2026-12-29`)

- **Decision (D3=A, ADR-012)**: the maintainer approved the Phase 6 deployment with the five advisories documented as a residual-risk exception. No dependency changes were made in Phase 6.
- **Re-check at decision time**: `npm audit --json` still reports 0 critical / 2 high / 3 moderate (5 total). `astro@7.5.5` is now the latest npm release but still declares `svgo: ^4.1.0`; `svgo@4.1.0` remains latest with `css-select ^6.0.0` / `css-what ^7.0.0`; `svg/svgo#2357` is still open and unmerged, and `#2349` is still open.
- **Controls**: `experimental.svgOptimizer` remains disabled; SVGs are repository-owned static files under `public/`; Dependabot alerts/security updates, secret scanning and push protection are enabled at repository creation; `npm audit` is re-run before dependency changes and when upstream releases land; this exception is reviewed no later than `2027-01-31`.
- **Not changed**: `spike/svgo-overrides-test` (`3dfb461`) remains unmerged and untouched.
- **GitHub Dependabot observation (`2026-12-30`)**: GitHub reports 9 open alerts (2 high, 7 medium) for the same `domutils`/`css-what` packages in this chain; `npm audit` reports 5 entries. The ADR-012 exception applies to the chain as a whole; no dependency was changed.
