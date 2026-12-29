# Astro 5 → Astro 7.5.4 Controlled Upgrade Evaluation

> **Evaluation Branch**: `spike/astro-7-upgrade` (`6e2bbc0`, branched from `main` at `6dc0e99`)
> **Date**: `2026-12-29`
> **Main Branch Baseline**: `main` remains on `astro@5.18.2` (untouched; restored via `npm ci`)
> **Environment**: Node.js `v24.13.0` · npm `11.19.0` · Windows (PowerShell 5.1)
> **Rule Compliance**: `npm audit fix --force` was **NOT** run. No production code was altered on `main`.

---

## 1. Executive Summary & Recommendation

**Recommendation: APPROVE merging `astro@7.5.4` into `main` in a dedicated commit (with an ADR-001 amendment + `astro/zod` import cleanup), and track the remaining `svgo@4.1.0` transitive advisories before Phase 6 deployment.**

Upgrading `astro` from `5.18.2` to `7.5.4`:

1. **Zero breaking build/runtime changes**: All 64 HTML pages, 18 unit tests, 8 governance guards, 34 stress-test cases, and 3,277 built asset references pass **without modifying a single source file**.
2. **Major vulnerability reduction**:
   - `critical`: **1 → 0** (`GHSA-26w7-cxv4-gfx2` AVIF RCE eliminated)
   - `high`: **5 → 2** (`sharp` ×3, `zod`, `zod-to-ts` all eliminated)
   - `low`: **1 → 0** (`esbuild` dev-server file read eliminated — Vite 8 / Rolldown removes `esbuild` completely)
   - `moderate`: **2 → 3** (all 13 direct Astro advisories eliminated; `astro` is now flagged `moderate` solely via transitive `svgo@4.1.0`)
   - **Total**: **9 → 5**
3. **Cleaner, faster toolchain**:
   - Net **−83 audited packages** (`361 → 278`; lockfile entries `466 → 375`).
   - Build duration drops from **`2.11s` → `1.15s`** (**~45% faster**).
   - Node engine floor moves from `>=22.19.0` to `>=22.23.4` (`engines.node: "^22.23.4 || >=24.0.0"`), satisfied by Node 24.x.
4. **Phase 6 Gate Reminder**: Two transitive **High** advisories (`css-select@6.0.0` and `domutils@3.2.2`, both pulled solely by `svgo@4.1.0`) still remain. Per the Phase 6 security requirement (*zero Critical and zero High vulnerabilities before deploy*), these must be resolved before Phase 6 — see Section 6 for concrete options.

---

## 2. Lockfile Version Comparison (`package-lock.json`)

| Package | Role | `main` (`astro@5.18.2`) | `spike/astro-7-upgrade` (`astro@7.5.4`) | Change |
| --- | --- | --- | --- | --- |
| `astro` | Direct dep | `5.18.2` | `7.5.4` | Major upgrade |
| `@astrojs/sitemap` | Direct dep | `3.7.8` | `3.7.8` | Compatible (latest) |
| `@astrojs/check` | Direct devDep | `0.9.12` | `0.9.12` | Compatible |
| `pagefind` | Direct devDep | `1.6.0` | `1.6.0` | Compatible |
| `typescript` | Direct devDep | `5.9.3` | `5.9.3` | Compatible (`^5.0.0 \|\| ^6.0.0`) |
| `vite` | Transitive (`astro`) | `6.4.6` | `8.4.6` | Major upgrade (via Astro 7) |
| `rolldown` | Transitive (`vite`) | *(absent)* | `1.5.1` | Replaces `esbuild` |
| `esbuild` | Transitive (`vite`/`astro`) | `0.27.7` | *(absent)* | Removed |
| `shiki` | Transitive (`astro`) | `3.23.0` | `4.8.3` | Major upgrade |
| `zod` (hoisted) | Transitive | `4.6.7` | `4.6.7` | Same |
| `zod` (nested in `astro`) | Transitive (`astro`) | `3.25.76` | *(absent)* | Eliminates Zod v3 vuln |
| `sharp` | Transitive (`astro`) | `0.34.5` | `0.35.6` | Patched |
| `svgo` | Transitive (`astro`) | `4.1.0` | `4.1.0` | Unchanged (latest on npm) |
| `css-select` | Transitive (`svgo`) | `6.0.0` | `6.0.0` | Unchanged (`svgo` pins `^6.0.0`) |
| `css-what` | Transitive (`svgo`/`css-select`) | `7.0.0` | `7.0.0` | Unchanged (`svgo` pins `^7.0.0`) |
| `domutils` | Transitive (`css-select`) | `3.2.2` | `3.2.2` | Unchanged |
| Lockfile entries | Total | `466` | `375` | `−91` entries (`−83` audited) |

`package.json` diff on `spike/astro-7-upgrade` (`2 files changed, +2734 / -4077` incl. lockfile):
- `"engines.node"`: `"^22.19.0 || >=24.0.0"` → `"^22.23.4 || >=24.0.0"`
- `"dependencies.astro"`: `"^5.7.0"` → `"^7.5.4"`

---

## 3. `npm audit --json` Before vs After Breakdown

### 3.1 Summary Counts

| Severity | `main` (`astro@5.18.2`) | `spike/astro-7-upgrade` (`astro@7.5.4`) | Delta |
| --- | ---: | ---: | ---: |
| Critical | **1** | **0** | `−1` |
| High | **5** | **2** | `−3` |
| Moderate | **2** | **3** | `+1` *(see note)* |
| Low | **1** | **0** | `−1` |
| **Total** | **9** | **5** | **`−4`** |

*(Note: `astro` dropped from `critical` on `main` to `moderate` on `spike/astro-7-upgrade` solely because it transitively depends on `svgo@4.1.0`; that reclassification accounts for the `moderate` count moving from `2` to `3`.)*

### 3.2 Eliminated Advisories (Astro 5.18.2 → 7.5.4)

| Package | Severity | Direct? | Key Advisories Eliminated |
| --- | --- | --- | --- |
| `astro` (13 direct advisories) | Critical / High / Moderate / Low | Yes | `GHSA-26w7-cxv4-gfx2` (critical AVIF RCE), `GHSA-2pvr-wf23-7pc7` (high SSRF), `GHSA-8hv8-536x-4wqp` (high slot XSS), `GHSA-j687-52p2-xcff`, `GHSA-jrpj-wcv7-9fh9`, `GHSA-f48w-9m4c-m7f5`, `GHSA-4g3v-8h47-v7g6`, `GHSA-376h-93r7-7g6f`, `GHSA-98hj-9722-w3j8`, `GHSA-r3h5-4585-7x3w`, `GHSA-xr5h-phrj-8vxv`, `GHSA-7pw4-f3q4-r2p2`, `GHSA-mh32-jxcr-mh9f` |
| `sharp` | High | No (`astro`) | `GHSA-f88m-g3jw-g9cj` (libvips), `GHSA-rgj7-g3m4-5g8c` (libheif), `GHSA-wq5f-xc86-pv6w` (librsvg) |
| `zod` (`3.25.76` nested) | High | No (`astro`) | `GHSA-mrhx-c7xc-m3w5` (memory exhaustion on oversized constrained collections) |
| `zod-to-ts` | High | No (`astro`) | Propagated via `zod` v3 |
| `esbuild` | Low | No (`vite`/`astro`) | `GHSA-g7r4-m6w7-qqqr` (Windows dev-server file read) |

### 3.3 Residual Advisories on `spike/astro-7-upgrade` (5 Total)

Every residual advisory on `astro@7.5.4` traces **exclusively** to `astro@7.5.4 → svgo@4.1.0`:

```text
astro@7.5.4 (moderate, direct)
└── svgo@4.1.0 (moderate, transitive — latest published on npm)
    ├── css-select@6.0.0 (high, transitive — pinned ^6.0.0)
    │   ├── css-what@7.0.0 (moderate, deduped)
    │   └── domutils@3.2.2 (high, transitive)
    └── css-what@7.0.0 (moderate, transitive — pinned ^7.0.0)
```

| Package | Severity | Direct? | Advisories | Latest Patched Version on npm |
| --- | --- | --- | --- | --- |
| `domutils` | **High** | No (`css-select`) | `GHSA-42h4-gpjh-8xhf` (high), `GHSA-67qx-9g9r-35qr` (high), plus 4 moderate (`GHSA-qx47-vpjg-465w`, `GHSA-f3vc-4w2g-4762`, `GHSA-5pwf-qwq7-cwxj`, `GHSA-pvqx-4ghw-x6gp`) | `4.1.2` (major bump vs `3.2.2`) |
| `css-select` | **High** | No (`svgo`) | Via `css-what` and `domutils` | `7.0.0` (major bump vs `svgo`'s `^6.0.0`) |
| `css-what` | Moderate | No (`svgo`) | `GHSA-4x64-245j-54h4`, `GHSA-2xp8-p559-r942`, `GHSA-9j36-46c5-8qff` | `8.1.0` (major bump vs `svgo`'s `^7.0.0`) |
| `svgo` | Moderate | No (`astro`) | Via `css-select` and `css-what` | `4.1.0` (**no newer release exists**) |
| `astro` | Moderate | Yes | Via `svgo` only | `7.5.4` (no newer `svgo` range yet) |

*(Note: `npm audit` on `astro@7.5.4` suggests `"fixAvailable": { "name": "astro", "version": "5.15.9", "isSemVerMajor": true }` — **do NOT follow this**, as downgrading to `5.15.9` reintroduces all 13 direct Astro advisories including the critical AVIF RCE.)*

---

## 4. Compatibility & Migration Findings

1. **`astro.config.mjs`**: Works unmodified (`output: 'static'`, `trailingSlash: 'always'`, `@astrojs/sitemap@3.7.8`, dual-theme `shikiConfig`).
2. **`src/content.config.ts`**: Works unmodified, **but emits 11 TypeScript deprecation hints (`ts(6385): 'z' is deprecated`)** because Astro 7 deprecates `import { z } from 'astro:content'` in favor of `import { z } from 'astro/zod'`. When merging into `main`, switch that single import line to eliminate all 11 hints.
3. **`@astrojs/sitemap@3.7.8`**: Generates `dist/sitemap-index.xml` cleanly with bilingual `i18n` config.
4. **`@astrojs/check@0.9.12` + `typescript@5.9.3`**: Runs cleanly (`0 errors, 0 warnings, 11 hints`).
5. **`pagefind@1.6.0`**: Indexes both languages (`en`, `zh-cn`) cleanly.
6. **Governance & Stress Test**: All 8 guards and all 34 stress-test cases pass unmodified.
7. **Node.js requirement**: CI workflows (Phase 4D) should pin Node `24` (or `>=22.23.4`).

---

## 5. Verification & Build Output Comparison

| Metric | `main` (`astro@5.18.2`) | `spike/astro-7-upgrade` (`astro@7.5.4`) | Delta |
| --- | --- | --- | --- |
| `npm run check:guards` | 8/8 PASS | 8/8 PASS | Same |
| `npm run check:stress` | 34/34 PASS | 34/34 PASS | Same |
| `npm test` | 18/18 PASS (360.5 ms) | 18/18 PASS (388.7 ms) | Same |
| `npm run typecheck` | 44 files · `0 err / 0 warn / 0 hint` | 44 files · `0 err / 0 warn / 11 hints` | Fixable (`astro/zod`) |
| `astro build` duration | `2.11s` | `1.15s` | **−0.96s (−45%)** |
| HTML pages built | `64` | `64` | Identical |
| Pagefind indexed pages | `62` (`en`, `zh-cn`) | `62` (`en`, `zh-cn`) | Identical |
| Pagefind indexed words | `6,914` (`0.100s`) | `6,943` (`0.093s`) | `+29` tokens (Shiki 4 markup diff) |
| `SearchModal` client JS | `5,192 B` raw / `2,263 B` gzip | `5,825 B` raw / `2,454 B` gzip | `+633 B` raw / `+191 B` gzip |
| Total CSS in `dist/_astro/` | `32,428 B` (4 files) | `33,053 B` (4 files) | `+625 B` (+1.9%) |
| `check-dist-smoke.mjs` | 64 pages · 3,277 refs · 17/17 HTTP 200 | 64 pages · 3,277 refs · 17/17 HTTP 200 | Identical |

---

## 6. Residual Risk Analysis & Pre-Phase-6 Action Plan

**Risk Assessment of Residual `svgo@4.1.0` Advisories**:
- `svgo` runs strictly at **build time** inside Node on **trusted repository-owned SVG assets** (never on untrusted runtime user input), and the deployed GitHub Pages artifact contains zero server runtime or `svgo` code.
- **However**, per the Phase 6 deployment security gate, we must NOT simply waive the 2 residual High advisories without resolving them or getting an explicit documented exception.

**Recommended Execution Path (after user review)**:

1. **In Phase 4D (immediately after approval)**:
   - Amend **ADR-001** in [DECISIONS.md](../.governance/DECISIONS.md) (record Astro 5.18.2 → 7.5.4 decision, Node `>=22.23.4` requirement, Vite 8 / Rolldown, Shiki 4).
   - Merge `spike/astro-7-upgrade` into `main` and change `import { z } from 'astro:content'` → `import { z } from 'astro/zod'` in `src/content.config.ts` to restore `0 errors / 0 warnings / 0 hints`.
2. **Before Phase 6 deployment (resolve remaining 2 High advisories)**:
   - **Preferred**: Re-check `svgo` / `astro` release right before Phase 6; if `svgo@>=4.2.0` (or `5.x`) ships with `css-select@^7.0.0` and `css-what@^8.1.0`, update cleanly.
   - **Alternative (spike first)**: Test scoped `overrides` in `package.json` (`css-select: ^7.0.0`, `css-what: ^8.1.0`, `domutils: ^4.1.2`) on an isolated branch and verify full SVG processing + `check-dist-smoke.mjs` + visual inspection before adopting. Never apply untested overrides blindly.
