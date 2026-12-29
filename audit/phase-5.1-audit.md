# Phase 5.1 Audit Report — G3 Lint Gate & Changelog Architecture Optimization

> **Status**: Complete (Phase 5.1) — local commits only; **stopped for maintainer review**
> **Date**: `2026-12-29` (Europe/Berlin)
> **Scope authorized**: implement G3 lint as a blocking CI gate; optimize Changelog size via static index + per-release detail pages; full regression; report; local git commit. **Nothing else.**
> **Constraints observed**: `spike/svgo-overrides-test` untouched/unmerged; zero releases deleted; main repository `dsh-config-manager` untouched; no GitHub remote/repository created; no GitHub Pages changes; no push; no deployment; Phase 6 not started; no unrelated refactors or mass reformatting.
> **Environment**: Windows · Node `v24.13.0` · npm `11.19.0` · Astro `7.5.4` · TypeScript `5.9.3`.

---

## 1. G3 — Original Definition and Implementation Result

### 1.1 Original governance definition (read before changing anything)

From [`quality/QUALITY-STANDARDS.md`](../quality/QUALITY-STANDARDS.md) (before this task), G3 was:

> **G3 | Lint / Format Check** — “Enforces consistent TS/Astro/Markdown formatting and catches common errors.” Fail condition: “Any lint error or formatting violation.” Active phase: “Phase 4–5”.

The Phase 5 audit had recorded G3 as **not implemented** (no lint config, script, or CI step). The Phase 5.1 authorization specifically required: implement the gate with ESLint for source/script/test code, integrate it into CI and `check:all`, update governance docs/tests, avoid broad ignore rules, avoid disabling rules in bulk, avoid mass formatting, and keep TypeScript standards unchanged.

### 1.2 Implementation result

- **G3 is now active and blocking**: `npm run lint` = `eslint . --max-warnings=0`, executed in `.github/workflows/ci.yml` and the `deploy-pages.yml` verification job (before typecheck/build/deploy), included in `npm run check:all`, and required by `scripts/guards/check-ci-gates.mjs` for CI workflows (stress case **ST-39**).
- **Scope now enforced**: executable project code — `src/**/*.{ts,astro}`, `scripts/**/*.mjs`, `tests/**/*.ts`, `tests/e2e/**/*.mjs`, `eslint.config.js`, `astro.config.mjs`, `playwright.config.ts` — with `@eslint/js` recommended, `typescript-eslint` recommended (non-type-aware; strict type checking remains `astro check && tsc --noEmit`) and `eslint-plugin-astro` flat recommended (Astro frontmatter, template and `<script>` parsing through `astro-eslint-parser` + `@typescript-eslint/parser`).
- **Markdown handling (explicit scope reconciliation, recorded in ADR-009 and QUALITY-STANDARDS G3)**: no separate Markdown formatter was introduced (it would flag large volumes of pre-existing prose and require mass reformatting or broad rule exclusions, both forbidden by the task). Markdown **structure** remains enforced deterministically by `check-content-standards`, `check-bilingual-parity` and `check-governance` (frontmatter, heading order, code fences, bilingual pairing, relative links). This is a narrower scope than the literal word “Markdown formatting” in the old G3 text; the gate description was updated to state the enforced scope explicitly rather than implying an unimplemented formatter.
- **Issues found and fixed (26 pre-existing errors; zero rules disabled in bulk)**:

| Rule / issue | Count | Resolution |
| --- | ---: | --- |
| `no-var` in inline `<script>` blocks | 11 | Converted to `let`/`const` in `BaseLayout.astro`, `404.astro`, and the root `index.astro` language redirect (no behavioural change; verified by build + E2E) |
| `no-empty` for empty `catch` blocks guarding `localStorage` | 5 | Added explicit privacy-mode comments inside each catch (`LocaleSwitcher`, `ThemeToggle`, `BaseLayout`, `404`, root redirect) |
| `no-undef` for Node globals in `tests/e2e/serve-dist.mjs` | 8 | Corrected config scope: all `**/*.{js,mjs,cjs}` files receive `globals.node` |
| `no-unused-vars` for intentional rest-sibling destructure (`_ignored`) | 1 | Enabled the narrow `ignoreRestSiblings: true` option and unified unused-var options (`^_`-prefixed args/vars/errors ignored) across JS/MJS/TS/Astro |
| `no-control-regex` for `\u0000` code-span sentinel | 1 | Replaced the NUL sentinel with private-use `\uE000` in `renderInlineMarkdown` (same behaviour, covered by existing rendering tests) |

- **Result**: `npm run lint` exits `0` with `--max-warnings=0`; no inline `eslint-disable` comments were added; ignores cover only generated/dependency directories (`node_modules`, `dist`, `.astro`, `playwright-report`, `test-results`, `public/pagefind`).

---

## 2. Lint Dependencies & Version Compatibility

All added as **devDependencies** (no runtime dependency changed); registry review performed on `2026-12-29` before installation.

| Package | Declared range | Installed | Node engines | Compatibility notes |
| --- | --- | --- | --- | --- |
| `eslint` | `^10.17.0` | `10.17.0` | `^20.19.0 \|\| ^22.13.0 \|\| >=24` | Supported current major; satisfies project `^22.23.4 \|\| >=24.0.0` and local Node 24.13.0. ESLint 9.39.5 was rejected because it is on the deprecated/unsupported line (npm emits a deprecation warning). |
| `@eslint/js` | `^10.0.1` | `10.0.1` | `^20.19.0 \|\| ^22.13.0 \|\| >=24` | Peer `eslint ^10.0.0` |
| `typescript-eslint` | `^8.79.0` | `8.79.0` | `^18.18.0 \|\| ^20.9.0 \|\| >=21.1.0` | Peer `eslint ^8.57.0 \|\| ^9.0.0 \|\| ^10.0.0`; peer `typescript >=4.8.4 <6.1.0` — project TS `5.9.3` OK |
| `eslint-plugin-astro` | `^1.7.0` | `1.7.0` | `^18.18.0 \|\| ^20.9.0 \|\| >=21.1.0` | Peer `eslint >=8.57.0`; depends on `astro-eslint-parser ^1.3.0` → installed `1.4.0`; sets Astro parser + TypeScript parser automatically in flat config. Verified working with ESLint `10.17.0`. |
| `globals` | `^17.15.1` | `17.15.1` | `>=18` | Browser/Node global definitions for flat config |

**Why not `eslint-plugin-astro@3.2.3` (latest)?** Versions 2.x/3.x declare Node engines `^22.22.3 || ^24.16.0 || >=26.3.0` and `astro-eslint-parser` 2.x/3.x the same. That exceeds the project's supported `>=24.0.0` range (local Node is 24.13.0) and would require raising the project's Node floor or running an unsupported Node combination. 1.7.0 is the newest Astro plugin line compatible with the project's Node range and its peer range (`eslint >=8.57`) includes ESLint 10. This trade-off is recorded in ADR-009 and should be revisited when the Node floor or plugin engine range changes.

**Security impact**: `npm audit --json` before and after all Phase 5.1 installations is unchanged: **0 Critical / 2 High / 3 Moderate / 0 Low (5 total)** — all in the pre-existing `astro@7.5.4 → svgo@4.1.0` chain. No new advisories come from the lint toolchain; no `npm audit fix --force` was run. See [`audit/dependency-security-audit.md`](./dependency-security-audit.md) §7.

---

## 3. Lint Configuration Design ([`eslint.config.js`](../eslint.config.js))

Flat config (`defineConfig` from `eslint/config`), ordered as:

1. **Ignores (only generated/dependency output)**: `node_modules/**`, `dist/**`, `.astro/**`, `playwright-report/**`, `test-results/**`, `public/pagefind/**`.
2. `js.configs.recommended`, `...tseslint.configs.recommended`, `...astro.configs['flat/recommended']`.
3. `src/**/*.astro`: browser + Node globals; core `no-unused-vars` off, `@typescript-eslint/no-unused-vars` on with `argsIgnorePattern: '^_'`, `varsIgnorePattern: '^_'`, `caughtErrorsIgnorePattern: '^_'`, `ignoreRestSiblings: true`.
4. `src/**/*.ts`, `tests/**/*.ts`, `playwright.config.ts`: browser + Node globals + the same unused-vars options.
5. `**/*.{js,mjs,cjs}`: Node globals + the same unused-vars options (core rule off, TS-aware rule on).

- **No type-aware lint rules** are enabled: they would require an `tsconfig` project service and duplicate the strict `astro check` + `tsc --noEmit` pass. Type-safety coverage is unchanged (G4).
- **Files outside scope**: Markdown/MDX, JSON data, CSS (covered by existing content/token guards), SQL, etc. — not executable code for ESLint; Markdown structure covered as described in §1.2.
- **Script changes**: `package.json` adds `"lint": "eslint . --max-warnings=0"` and inserts `npm run lint` into `check:all` (after stress tests, before typecheck).

---

## 4. CI Gate Verification

- [`.github/workflows/ci.yml`](../.github/workflows/ci.yml): added step **“Lint (ESLint)”** (`npm run lint`) after the governance stress test and before typecheck/build. Any non-zero exit blocks the remaining steps (GitHub Actions default fail-fast; no `continue-on-error`).
- [`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml): `npm run lint` added inside the `verify-and-build` gate block; the `deploy` job keeps `needs: verify-and-build`, so lint failure blocks Pages deployment.
- [`.github/workflows/sync-releases.yml`](../.github/workflows/sync-releases.yml): `npm run lint` runs in its verification block after `npm test`; snapshot data can only be committed when lint passes.
- [`.github/workflows` guard](../scripts/guards/check-ci-gates.mjs): required CI gates now include `lint`; stress case **ST-39** creates a fixture CI workflow with every other gate but without lint and asserts the guard exits `1` with a lint-gate message. Existing ST-34 compliant fixture now includes `npm run lint`. Stress suite = **39/39 PASS**.
- **Not verified remotely**: no GitHub remote/repository exists (Phase 6 not authorized), so the workflow has not been executed on GitHub Actions. Local verification: `npm run check:guards` → all 8 guards pass (including `check-ci-gates` on the 3 real workflows); `npm run check:stress` → 39/39; `npm run lint` → exit 0. The failure-blocking behavior itself is structural (`run: npm run lint` without `continue-on-error`, earlier step in the job) and locally proven for the guard, not an observed remote run.

---

## 5. Changelog New Architecture

Decision: **ADR-008** in [`.governance/DECISIONS.md`](../.governance/DECISIONS.md).

- **Old files/behaviour**: `src/pages/[lang]/changelog.astro` rendered all 30 releases with full bodies into a single page per locale (~419 KB HTML each). The **URL `/<lang>/changelog/` is preserved**.
- **New routes**:
  - `src/pages/[lang]/changelog/index.astro` → `/<lang>/changelog/` — release index. Shows page header + sync count/timestamp, then a chronological `ReleaseCard mode="summary"` list: version tag, publication date, `Latest`/`Pre-release` badges, localized **Summary** (from the release's leading blockquote paragraph, locale-scored EN vs zh-CN), **Key updates** (first four bullet items, fallback: section headings), an internal **“Read full release notes →”** link to the detail page, and the existing external GitHub Release link. No full bodies are inlined (`data-pagefind-body` still indexes the summaries).
  - `src/pages/[lang]/changelog/[tag].astro` → `/<lang>/changelog/<tag>/` — static detail page per release per locale (tag used verbatim in the URL, e.g. `/en/changelog/v0.20.0/`, `/zh-cn/changelog/v0.15.0/`). Contains breadcrumbs (`Home / Changelog / <tag>`), page H1 = tag, full sanitized release body (`renderSafeReleaseMarkdown(body, 2)` — headings at H2 below the page H1), `Latest`/`Pre-release` badges, publication date, GitHub Release link (`target="_blank" rel="noopener noreferrer"`), and newer/older release + back-to-changelog navigation.
  - 30 releases × 2 locales = **60 static detail pages**; all 30 releases retained with **full body and full history**.
- **Shared logic**: `summarizeRelease(rawBody, lang)` in `src/lib/github.ts` produces plain-text `{ summary, highlights }` (no HTML injection; ignores code fences; truncates summary at 240 chars and each highlight at 160 chars; falls back to paragraphs/headings when a release has no blockquote/bullets). `releaseDetailPath(lang, tag)` in `src/i18n/routing.ts` builds localized URLs. `ReleaseCard` extends with `mode`, `detailHref`, `asPage` props while still rendering the existing full body and GitHub link on detail pages.
- **URL safety / sanitization unchanged**: detail pages reuse `renderSafeReleaseMarkdown` + `sanitizeReleaseHtml`; no raw HTML from `releases.json` enters any page; all links in bodies are `https:` and receive `rel="noopener noreferrer"`. Old external release links are unchanged; internal old `/<lang>/changelog/` links remain valid (index). No previous detail URLs existed to redirect.
- **SEO / search**: each detail page uses `BaseLayout` → unique `<title>` (`<tag> · Changelog · DSH Config Manager`), unique meta description prefixed with the tag (≤160 chars), canonical `https://xiajiajun516.github.io/dsh-config-manager-website/<locale>/changelog/<tag>/`, bidirectional `hreflang` (`zh-CN` ↔ `en`, `x-default` → EN), Open Graph/Twitter metadata and `og:type=article`; `data-pagefind-body` + `data-pagefind-filter="lang:<locale>"` index the full body. The sitemap automatically includes all 60 detail pages via `@astrojs/sitemap`.
- **UI text**: new keys `changelog.summary/highlights/readFull/backToChangelog/newerRelease/olderRelease/releaseNav` added in **both** `zh-cn` and `en`; the bilingual parity guard passes.
- **Docs updated**: [`architecture/SITE-SITEMAP.md`](../architecture/SITE-SITEMAP.md), [`docs/BILINGUAL-CONTENT-MAP.md`](../docs/BILINGUAL-CONTENT-MAP.md), [`docs/CONTENT-STRUCTURE.md`](../docs/CONTENT-STRUCTURE.md), [`design/INFORMATION-ARCHITECTURE.md`](../design/INFORMATION-ARCHITECTURE.md), [`design/COMPONENT-CONTRACTS.md`](../design/COMPONENT-CONTRACTS.md), [`architecture/SYSTEM-ARCHITECTURE.md`](../architecture/SYSTEM-ARCHITECTURE.md), [`architecture/DIRECTORY-STRUCTURE.md`](../architecture/DIRECTORY-STRUCTURE.md), [`architecture/DATA-SYNC-ARCHITECTURE.md`](../architecture/DATA-SYNC-ARCHITECTURE.md).

---

## 6. Release Page Count

| Metric | Before | After |
| --- | ---: | ---: |
| Release tags retained | 30 | **30** |
| Changelog index pages | 2 (EN, zh-CN) | 2 (EN, zh-CN) |
| Release detail pages | 0 | **60** (30 tags × 2 locales) |
| Total HTML pages | 66 (32 pairs + `/` + `/404`) | **126** (62 pairs + `/` + `/404`: EN 62, zh-CN 62, root, 404) |
| Localized sitemap URLs | 64 | **124** |
| Sitemap `<loc>` total | 65 (64 localized + root) | **125** (124 localized + root) |

Every tag in `src/data/releases.json` was checked to have an EN and zh-CN detail file; all index cards link to them (`scripts/check-dist-smoke.mjs` + Playwright test iterating 30 links per locale).

---

## 7. Before / After HTML Size & Performance Comparison

Baseline captured from the committed pre-optimization state (`npm run build`, `dist/` stats); after values from the Phase 5.1 build/stats (single local runs, Windows, Node 24.13). Raw reports (git-ignored): `test-results/phase5.1-baseline.json`, `test-results/phase5.1-after.json`.

| Metric | Before | After | Change |
| --- | ---: | ---: | --- |
| **Changelog index HTML (EN)** | 419,139 B | **102,958 B** | **−316,181 B (−75.4%)** |
| **Changelog index HTML (zh-CN)** | 419,334 B | **105,105 B** | **−314,229 B (−74.9%)** |
| **Largest Release detail HTML** | 419,334 B (zh changelog) | **123,219 B** (`zh-cn/changelog/v0.15.0/`) | **−296,115 B (−70.6%)** |
| Largest detail EN | — | 122,459 B (`v0.15.0`) | — |
| **All Release page HTML total** (index + details) | 838,473 B over 2 pages | **2,503,395 B over 62 pages** (index 208,063 B + 60 details 2,295,332 B) | +1,664,922 B (+198.6%) total due to duplicated site chrome; per-page payload down |
| All HTML pages total | 2,904,939 B / 66 files | 4,575,751 B / 126 files | +1,670,812 B (60 extra pages × shared chrome) |
| Total `dist/` size | 5,079,967 B / 198 files | 6,962,463 B / 323 files | +1,882,496 B (+37.1%) |
| `_astro` client JS / CSS | 5,916 B / 33,546 B | 5,916 B / 33,546 B | unchanged |
| Pagefind indexed pages / words | 64 pages / 26,006 words | **124 pages / 26,071 words** | +60 pages, +65 words |
| Pagefind index files total | 1,514,048 B | **1,703,718 B** | +189,670 B (+12.5%) |
| Build time (single run, `npm run build`) | 3.614 s | 4.024 s | +0.410 s (+11.3%; single runs, timing noise expected; +60 pages/60 index pages) |
| Local link integrity (smoke) | 66/66 pages, 64/64 localized sitemap, 3,335 refs, 21/21 HTTP, 0 errors | **126/126 pages, 124/124 localized sitemap, 5,431 refs, 23/23 HTTP, 0 errors** | all links valid |
| External link check | 180 unique / 180 pass / 0 fail / 0 subresources | **180 unique / 180 pass / 0 fail / 0 subresources** (126 HTML scanned) | unchanged |

**Interpretation**: the Changelog index and the worst-case release page are each about 70–75% smaller (the old worst page was the whole changelog). The total bytes of *all* release pages is larger because static generation repeats the shared header/footer/CSS references on 60 detail pages — this is inherent to deduplicating at the page level without adding client-side JavaScript; the bytes a reader downloads for the index or for one release are much smaller. `_astro` JS/CSS is unchanged. Pagefind grew 12.5% because it now indexes 60 more pages (but carries the same release content); release notes are confirmed searchable via the Pagefind-driven search E2E test (query `wallpaper` resolves to `/en/changelog/v…/`).

---

## 8. SEO, Sitemap, Pagefind & URL Verification

- `scripts/check-dist-smoke.mjs` (updated expectations: 126 HTML pages, 124 localized sitemap URLs) verifies for every localized page including all 60 release details:
  - unique `<title>` and unique meta description;
  - exact canonical URL (`/<locale>/changelog/<tag>/`);
  - exact bidirectional `hreflang` trio per page (including release details);
  - `og:url` = canonical, absolute `og:image`/`twitter:image` 1200×630 `og-cover.png`, `og:image:alt`, `twitter:card=summary_large_image`;
  - sitemap localized URL set equals the set of built localized pages (124/124);
  - `robots.txt` sitemap reference; OG image dimensions; homepage JSON-LD; build-output security (no external scripts/images/styles, iframes/objects/embeds, inline event handlers, dangerous URL schemes, `.map` files or `sourceMappingURL`).
- Added release-specific assertions in `check-dist-smoke.mjs`: every `releases.json` tag has EN + zh-CN detail pages with `dcm-release__body`, page tag H1, and a link from each locale's Changelog index.
- HTTP smoke routes extended with `/en/changelog/v0.20.0/` and `/zh-cn/changelog/v0.15.0/` (23/23 HTTP 200).
- Playwright validates: index summary/highlights/detail links/GitHub links; every one of the 30×2 detail pages returns 200 with full body container and status text; detail page canonical/hreflang/breadcrumb/pager/next-release link; Chinese index and detail pages; **Pagefind search for release-only text returns a `/en/changelog/v…/` detail URL**.
- Old navigation: header/footer `Changelog` links still target `/<lang>/changelog/` (existing navigation E2E passes); old release links (`https://github.com/…/releases/tag/<tag>`) unchanged; internal detail URLs are new and additive. No old detail URLs existed to redirect.

---

## 9. Full Test Results (Final Verification)

Run as `npm run check:all` on the final working tree (exit code `0`):

| Check | Command | Result |
| --- | --- | --- |
| Governance integrity | `node scripts/check-governance.mjs` | **PASS** — 7/7 checks; all required files exist; all relative markdown links resolve |
| Governance guards | `npm run check:guards` | **PASS** — 8/8 guards (incl. CI gates with `lint` requirement; boundary guard passes with the main repository clean at final check — 0 baseline entries; see note below) |
| Adversarial stress | `npm run check:stress` | **PASS** — **39/39** cases (ST-01…ST-39; ST-39 = missing lint gate rejected; ST-37/38 supply-chain) |
| Lint (G3) | `npm run lint` (`eslint . --max-warnings=0`) | **PASS** — exit 0, zero errors/warnings |
| Typecheck | `npm run typecheck` | **PASS** — 58 files, 0 errors / 0 warnings / 0 hints |
| Unit tests | `npm test` | **PASS** — **31/31** tests, 6 suites (includes 3 new `summarizeRelease` tests + release-detail-path routing test; full-archive test 30 entries) |
| Build + Pagefind | `npm run build` | **PASS** — **126 HTML pages**; Pagefind 2 languages / **124 pages / 26,071 words** |
| Dist smoke | `node scripts/check-dist-smoke.mjs` | **PASS** — 126/126 pages, 124/124 localized sitemap URLs, 5,431 refs, 23/23 HTTP 200, 0 errors |
| External links | `npm run check:links` | **PASS** — 126 HTML pages, 180 unique external links, 180 pass, 0 fail, 0 third-party subresources |
| Playwright (E2E + responsive + axe + keyboard + performance) | `npx playwright test` | **PASS** — **161/161 tests** (0 failed, 0 skipped) |

Regression focus items:

1. **EN/zh-CN page count parity**: `en` 62 HTML, `zh-cn` 62 HTML (+ root + 404) — equal. Sitemap 124 localized = 62×2.
2. **Every release has its detail page**: smoke + E2E verify 30 tags × 2 locales = 60 detail pages, all HTTP 200, full body container, H1 tag, index link.
3. **Old Changelog navigation**: header/footer links still point to `/<lang>/changelog/`, page loads; index URL preserved.
4. **Titles & SEO**: 124 localized pages have unique titles/descriptions; canonical/hreflang/OG/Twitter exact; detail pages included.
5. **Sitemap / hreflang**: sitemap set matches built localized pages exactly; hreflang trio verified on every localized page including details.
6. **Search index contains release content**: Pagefind indexed 124 pages / 26,071 words; E2E `wallpaper` query yields a release detail URL.
7. **All links**: internal refs 5,431 all resolve; HTTP 23/23; external 180/180.
8. **Mobile layout**: 375/768/1024/1440 viewports tested on 12 pages (now including `/en/changelog/v0.20.0/` and `/zh-cn/changelog/v0.15.0/`) — no horizontal overflow; 320px reflow on 10 core pages passes; menumodal/sidebar/code/table checks pass.
9. **Keyboard**: skip link, theme menu arrows, dialog focus trap, Tabs, copy button, mobile menu & docs drawer — all pass.
10. **axe-core**: no regression — axe WCAG A/AA tags scanned across the expanded page set (13 pages × Light/Dark + open search dialog in both themes) with **zero violations**; structure checks (single H1/no skipped headings/alt) on 14 pages incl. detail pages; 320px reflow passes. (Independent full-impact scan also returned zero in the final Phase 5 build; see Phase 5 audit. This remains an automated + scripted check, not a WCAG certification.)

---

## 10. Remaining Issues & Risks

| # | Item | Status / risk | Suggested follow-up |
| --- | --- | --- | --- |
| 1 | **G3 Markdown formatting scope is narrower than the old wording** | Markdown structure is guarded; prose formatting (line length, table alignment, etc.) is not auto-formatted because that would trigger mass reformatting or broad rule exclusions. G3 description updated; ADR-009 records the decision. | If maintainer wants automatic Markdown formatting, approve a dedicated Markdown linter/formatter and a one-time baseline/change-set via CHANGE-POLICY. |
| 2 | **eslint-plugin-astro kept at 1.7.0** | Latest 3.2.3 / 2.x requires Node `^22.22.3 \|\| ^24.16.0 \|\| >=26.3.0`, incompatible with project `>=24.0.0` and local Node 24.13.0. 1.7.0 works with ESLint 10.17.0 (verified), but is an older plugin line. | Monitor plugin compatibility; upgrade when the project Node floor is raised (e.g., `>=24.16.0`) or the plugin supports the project range. Re-run lint + full `check:all` after any upgrade. |
| 3 | **No type-aware lint rules** | `typescript-eslint` recommended (non-type-aware) is enabled; type safety comes from `astro check && tsc --noEmit`. Some type-related lint rules are not enforced. | Optional: evaluate `recommendedTypeChecked` with `projectService` if CI time budget allows. |
| 4 | **Residual dependency advisories unchanged** | 2 High + 3 Moderate in `astro@7.5.4 → svgo@4.1.0`; `spike/svgo-overrides-test` remains unmerged per maintainer decision. | Re-audit before Phase 6; prefer upstream `svg/svgo#2359`-era fix (PR #2357 / release) or an explicitly approved temporary override. |
| 5 | **Total HTML bytes across all release pages increased** | 838,473 B (2 monolithic pages) → 2,503,395 B (62 pages) because each static page repeats site chrome; `dist/` +37%, Pagefind +12.5%, build +~0.41 s. Per-page max and index size fall 70–75%. | Accepted trade-off for static, JS-free architecture. If total repository/artifact size matters, consider shared layout optimization later (no change proposed now). |
| 6 | **EN index "Key updates" show upstream bullet text, often Chinese-first** | Upstream Release notes are bilingual but many bullet items are Chinese and English translations often appear as following paragraphs; `summarizeRelease` selects the EN summary paragraph but does not translate bullets (no machine translation allowed). Structure is consistent across locales; content is faithful upstream text. | Optional improvement: locale-aware highlight extraction (prefer Latin-only bullets/paragraphs for EN); requires review of upstream note structure and tests. Not altered to avoid distorting upstream wording. |
| 7 | **Release Markdown renderer scope unchanged** | Supports headings, blockquotes, unordered lists, code fences, inline code, bold, HTTPS links; current 30 releases need nothing more (0 tables / 0 ordered lists / 0 images). Future upstream releases using other constructs would render them as plain paragraphs. | Extend sanitizer/renderer with tests when upstream starts using such constructs. |
| 8 | **Workflows / Dependabot not executed remotely** | No remote repo exists (Phase 6 not authorized); CI lint/Playwright/link steps are validated locally and structurally (guard/stress) but not observed on GitHub Actions. | Verify first CI run after Phase 6 repository creation/publication; then confirm Dependabot PRs activate. |
| 9 | **No screen-reader / 200% zoom / real-device / Firefox-WebKit certification** | Automated axe + 320px reflow + scripted keyboard checks pass; manual assistive-technology checks were not performed. | Continue treating the result as automated + scripted validation, not formal WCAG certification. |
| 10 | **Pagefind index size growth** | 1.51 MB → 1.70 MB (+12.5%) because 60 more pages are indexed; searches still return localized results and release detail pages. | Acceptable; re-measure after Phase 6 deployment and with future release volume. |
| 11 | **Concurrent external modifications in the main repository** | A sibling session was actively editing the main repository during Phase 5.1 verification (transiently 17 dirty files at HEAD `828b01e9`), which caused intermediate `check-main-repo-boundary` failures. Per DRIFT-PREVENTION §5 the website agent only read the main repo and refreshed the read-only baseline; the external session then committed its work (`af1be8c0`) and the final baseline capture contains **0 entries** (main repo clean). The final `npm run check:all` passed with the boundary guard reporting no violations and zero baseline notes. Zero writes were made to the main repository. | If another concurrent session edits the main repository in future, the guard will fail on changed/new files until the external work is committed or a new read-only baseline capture is recorded; this is by design (no blanket ignore). |

**Main-repository boundary note (Phase 5.1)**: A concurrent external session modified the main repository during Phase 5.1 verification (transient state observed at `HEAD 828b01e9`: 16 modified tracked files + 1 untracked file; hashes changed while the session worked, causing three intermediate boundary-guard failures). The website agent executed only read-only git/status/diff commands against `../dsh-config-manager`, never wrote to it, and recorded the observed state via the approved baseline mechanism. The external session subsequently committed its work; at final verification the main repository was clean at `HEAD af1be8c0` and the final baseline capture (`.governance/external-main-repo-baseline.json`, `recordedAt 2026-12-29T21:10:28Z`) has `entries: []`, with `previousBaseline` metadata retained for history. The guard itself was not weakened; any future dirty file or hash change fails again.

**No release was deleted; no full body was removed; sanitizer/safety policy unchanged; no new runtime dependency; no secret added; main repository untouched; no push/deploy.**

---

## 11. Change Inventory & Commit

- **Lint**: `eslint.config.js` (new); `package.json` scripts/devDeps; `package-lock.json`; CI workflows (`ci.yml`, `deploy-pages.yml`, `sync-releases.yml`); `scripts/guards/check-ci-gates.mjs`; `scripts/run-stress-test.mjs`; inline-script/style fixes in `BaseLayout.astro`, `404.astro`, `src/pages/index.astro`, `LocaleSwitcher.astro`, `ThemeToggle.astro`; control-char sentinel in `src/lib/github.ts`.
- **Changelog**: `src/pages/[lang]/changelog/index.astro` (new, replacing `changelog.astro`), `src/pages/[lang]/changelog/[tag].astro` (new), `ReleaseCard.astro` (summary/full/asPage modes), `src/lib/github.ts` (`summarizeRelease`, headingLevel option), `src/i18n/{routing,ui}.ts`, tests (`tests/unit/github.test.ts`, `tests/unit/routing.test.ts`, `tests/e2e/{site,search,responsive,a11y,performance}.spec.ts`), `scripts/check-dist-smoke.mjs`.
- **Governance/docs**: `.governance/DECISIONS.md` (ADR-008, ADR-009), `quality/{QUALITY-STANDARDS,TESTING-STRATEGY,GOVERNANCE-STRESS-TEST}.md`, `architecture/{SITE-SITEMAP,SYSTEM-ARCHITECTURE,DIRECTORY-STRUCTURE,TECHNOLOGY-DECISIONS,DATA-SYNC-ARCHITECTURE}.md`, `design/{INFORMATION-ARCHITECTURE,COMPONENT-CONTRACTS}.md`, `docs/{CONTENT-STRUCTURE,BILINGUAL-CONTENT-MAP}.md`, `AGENTS.md`, `README.md`, `audit/dependency-security-audit.md`, and this report `audit/phase-5.1-audit.md`.
- **Commit**: local commit according to project convention (one Phase 5.1 commit on `main`), no push, no remote; working tree clean after commit. The Phase 5.1 work stops here — **Phase 6 is not started**.
