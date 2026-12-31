# Phase 5 Audit Report — Browser E2E, Responsive, Accessibility, Performance & Security

> **Status**: Complete (Phase 5.1–5.6) — **Stopped for maintainer review prior to Phase 6**
> **Date**: `2026-12-29` (Europe/Berlin)
> **Scope authorized**: Phase 5 development plan (Playwright + axe-core test infrastructure, E2E, responsive, WCAG 2.1 AA audit, performance/SEO checks, external-link/security audit, manually reviewed full Release sync)
> **Constraints observed**: main repository `dsh-config-manager` untouched; `spike/svgo-overrides-test` kept unmerged and undeleted; no GitHub remote/repository created; no GitHub Pages setting changed; **no push and no deployment**; existing behaviour preserved; bilingual parity preserved; no hidden failures or bypassed checks.
> **Dependencies added**: `@playwright/test@^1.66.1` (installed `1.66.1`, Node `>=20`), `@axe-core/playwright@^4.14.1` (installed `4.14.1`, Node `>=22.12.0`, peer `playwright-core >=1.0.0`), `playwright-core@1.66.1`, `axe-core@4.14.1` — dev-only, reviewed before installation and recorded in [ADR-007](../.governance/DECISIONS.md); Chromium for Testing `161.0.8219.4` (Playwright chromium v1260). Runtime dependencies unchanged.

---

## 0. Summary of Results

| Verification | Command | Result |
| --- | --- | --- |
| Governance integrity | `node scripts/check-governance.mjs` | PASS — 7/7 checks, all relative links resolve |
| Governance guards | `npm run check:guards` | PASS — 8/8 guards |
| Adversarial stress test | `npm run check:stress` | PASS — **38/38** cases (ST-37/ST-38 added for action SHA pinning and job-scoped deploy permissions) |
| TypeScript / Astro diagnostics | `npm run typecheck` | PASS — 57 files, 0 errors / 0 warnings / 0 hints |
| Unit tests | `npm test` | PASS — **27/27** tests, 6 suites (routing, navigation, GitHub snapshot/rendering, sync script, search controller, theme) |
| Production build + Pagefind | `npm run build` | PASS — **66 HTML pages**, Pagefind 2 languages / 64 pages / **26,006 words** |
| Dist integrity, SEO/OG, build-output security, HTTP smoke | `node scripts/check-dist-smoke.mjs` | PASS — 66/66 pages, 64/64 localized sitemap URLs, 3,335 local refs, 21/21 HTTP 200, 0 errors |
| External links / subresources | `npm run check:links` | PASS — 66 pages, **180 unique external links, 180 passed, 0 failed, 0 third-party subresources** |
| Browser suite (Playwright Chromium) | `npx playwright test` | PASS — **137/137 tests** (final `check:all` run: 28.9 s; 0 failed, 0 skipped) |
| Dependency audit | `npm audit --json` | 0 Critical / **2 High** / **3 Moderate** / 0 Low (5 total) — all in the pre-existing `astro → svgo@4.1.0` chain; **no new advisories from Phase 5 tooling** |
| SVGO override branch | — | `spike/svgo-overrides-test` (`3dfb461`) unchanged and **not merged**, per maintainer decision |
| Release data | `npm run sync:github` (manual, reviewed) | **30 releases**, 232,298 body characters, newest `v0.20.0`, oldest `v0.2.2`, 30 unique tags, ordered newest-first, all URLs `https://github.com/xiajiajun516/dsh-config-manager/releases/tag/...`, 0 unsafe patterns |

> **Phase 5 completion criteria mapping**: browser test report → §2; responsive report → §3; accessibility report → §4; performance report → §5.1–5.2; SEO report → §5.3; external link report → §6.1; security audit → §6.2–6.4; failures/open issues → §7.

---

## 1. Phase 5.1 — Test Infrastructure

- **Existing test system reviewed**: `node:test` unit tests (`tests/unit/*.test.ts`, 27 tests), governance validator + 8 guard scripts + 38-case stress harness, `check-dist-smoke.mjs`, and the captured `dist/` workflow. No existing checks were removed, weakened or skipped.
- **New dev-only dependencies** (approved by maintainer on `2026-12-29` after version/compatibility/security review):
  - `@playwright/test` `^1.66.1` → installed `1.66.1`; `engines.node >=20`; depends on `playwright@1.66.1` / `playwright-core@1.66.1`.
  - `@axe-core/playwright` `^4.14.1` → installed `4.14.1`; `engines.node >=22.12.0`; peer `playwright-core >=1.0.0`; depends on `axe-core ~4.14.1` (installed `4.14.1`).
  - Compatibility: project requires Node `^22.23.4 || >=24.0.0`; CI uses Node 24; local Node `v24.13.0` — both satisfy the tooling requirements. No production/runtime dependency was added or upgraded.
  - Security impact: `npm audit` before and after installing was identical (`0/2/3/0`, total 5; same `astro@7.5.4 → svgo@4.1.0` chain). No `npm audit fix --force` was run.
- **Configuration**: [playwright.config.ts](../playwright.config.ts) — `testDir: tests/e2e`, Chromium desktop project, `retries: 2` on CI, `forbidOnly`, trace/screenshot on failure, reporters `list` + HTML (`playwright-report/`, git-ignored) + JSON (`test-results/results.json`, git-ignored), `webServer` launching [tests/e2e/serve-dist.mjs](../tests/e2e/serve-dist.mjs).
- **Test server**: [tests/e2e/serve-dist.mjs](../tests/e2e/serve-dist.mjs) serves the built `dist/` under the real GitHub Pages base path `/dsh-config-manager-website/`, mirrors trailing-slash directory handling and returns the custom `404.html` with HTTP 404 for unknown routes. It deliberately does **not** use `astro preview`, so the tests exercise the same subpath semantics as production.
- **npm scripts** added: `test:e2e` (= `npm run build && playwright test`), `check:links`; `check:all` now runs governance, guards, stress, typecheck, unit tests, build, smoke, external links and browser tests. CI (`ci.yml` and `deploy-pages.yml` verify job) installs Chromium with `npx playwright install --with-deps chromium` and runs `npm run check:links` + `npx playwright test` after the build/smoke steps.
- **Isolation**: Playwright tests run against `dist/` built from the working tree; reports and screenshots go to git-ignored `playwright-report/` and `test-results/`. Existing unit test command (`node --test tests/unit/*.test.ts`) and governance scripts are untouched by the browser tooling.

---

## 2. Phase 5.2 — Browser E2E Test Report

Spec file: [tests/e2e/site.spec.ts](../tests/e2e/site.spec.ts), `language.spec.ts`, `search.spec.ts`, `theme.spec.ts`, `keyboard.spec.ts`.

| Area required | Coverage | Result |
| --- | --- | --- |
| Homepage loading | EN + zh-CN homepages: HTTP 200, `<html lang>`, single visible H1, header/main/footer landmarks, title, zero console errors, zero failed local requests | PASS |
| Chinese / English routes | `/en/`, `/zh-cn/`, sitemap pair routes (`features/sync`, `docs/sync-guide`, etc.), direct deep-route access + reload | PASS |
| Navigation between pages | Header nav clicks to Features, Docs, Developers, Changelog, Community; URL + H1 assertions after each navigation | PASS |
| Search | `Ctrl+K` opens dialog, input focused; English `backup` returns 8 EN-localized results; Chinese `备份` returns only `zh-cn` results; empty query state; no results state | PASS |
| Search keyboard | `ArrowDown` selects, `Enter` opens selected result, `Escape` closes even with typed text, focus returns to trigger, Tab focus trap stays inside dialog | PASS |
| Theme switching | Manual System / Light / Dark via dropdown, persisted in `dcm-theme` across reload, `aria-checked` state | PASS |
| System theme follow | `prefers-color-scheme` dark → `data-theme="dark"`; live switch to light and back updates `data-theme` while preference remains `system`; no FOUC | PASS |
| Language selection & persistence | Root `/` detection for `zh-CN` → `/zh-cn/`, `en-US` → `/en/`, `ja-JP` → `/en/`; saved `dcm-lang` overrides browser language; manual switch preserves deep route (`/zh-cn/docs/sync-guide/` → `/en/docs/sync-guide/`) and persists; switch back preserves path | PASS |
| Changelog | Full 30-release data renders in both locales; first release `v0.20.0`; first body > 1,000 characters containing upstream headings (`Added`, `新增`); each card has a `target="_blank"` + `rel=noopener` GitHub Release link; body links are `https:` with `noopener` | PASS |
| Release links | All 30 Release links match `https://github.com/xiajiajun516/dsh-config-manager/releases/tag/…`; external-link script verifies them too | PASS |
| 404 page | Unknown route returns HTTP 404 and renders bilingual 404 with working `/zh-cn/` and `/en/` links | PASS |
| Refresh / deep routes | Reload of `/zh-cn/docs/sync-guide/` stays 200 with content; no console errors | PASS |
| Other interactions | Homepage Tabs (ArrowRight / Home / End, selected panel), CodeBlock copy button writes clipboard and announces "Copied", mobile menu + docs sidebar drawer open/close with focus restoration | PASS |

### Defects found and fixed during E2E work

| # | Defect found | Fix |
| --- | --- | --- |
| 1 | Skip link moved scroll but left keyboard focus on the link/body (main not focusable) | `<main id="main-content" tabindex="-1">` in [BaseLayout.astro](../src/layouts/BaseLayout.astro) |
| 2 | Dropdown / theme menu had no Arrow Up/Down/Home/End navigation (spec requires it) | Added roving focus with wraparound, trigger ArrowUp/Down opening, Tab close, focus returns to trigger on selection in `src/components/ui/Dropdown.astro` *(retired per ADR-014)* |
| 3 | Search dialog stayed open when pressing `Escape` with a typed query (`type="search"` natively consumes Esc) | Explicit Escape handler in `src/components/ui/SearchModal.astro` *(retired per ADR-015)* |
| 4 | Native dialog let Tab land on `<body>` between focus cycles | Explicit Tab/Shift+Tab focus trap in `src/components/ui/Dialog.astro` *(retired per ADR-014)* |
| 5 | Search options used `role="option"` wrapping an `<a>` → axe `nested-interactive` (serious) | Options are now non-interactive `div.dcm-search__hit` inside `li[role=option]` with click navigation + `data-url`; keyboard Enter unchanged |
| 6 | Search trigger accessible name did not include visible `⌘K` → axe `label-content-name-mismatch` (serious) | Accessible name includes visible shortcut (`Search docs… ⌘K` / `搜索文档… ⌘K`), icon/shortcut spans `aria-hidden`, `aria-keyshortcuts="Control+K Meta+K"`; CSS pseudo-element icon replaced by `aria-hidden` span |
| 7 | Locale switcher on `zh-cn` pages had accessible name "切换语言: English" while visible text is "EN" | Accessible name now includes visible text: "切换语言: EN" / "Language: 中文" |
| 8 | Mobile 375px header overflowed by ~32px (actions forced page width) | Hide brand wordmark at `<=480px` while keeping the icon; brand link gets `aria-label="DSH Config Manager"` |
| 9 | Markdown tables in docs overflowed the page at 1024px | `.prose table` becomes an internal horizontal scroll region (`display:block; max-width:100%; overflow-x:auto`); [prose.css](../src/styles/prose.css) |
| 10 | Prose links relied on colour only → axe `link-in-text-block` | Underline added for `.prose a`; inline code and long links wrap with `overflow-wrap: anywhere` |
| 11 | Release bodies rendered GitHub blockquotes as literal `>` paragraphs and emitted `<h4>` after `<h2>` (heading jump) | Blockquote support + all release headings rendered as `<h3>` in [github.ts](../src/lib/github.ts); styled in `src/components/ui/ReleaseCard.astro` *(retired per ADR-015)*; unit tests updated |
| 12 | External link audit found `https://github.com/xiajiajun516/dsh-config-manager/stargazers` returns **404** from GitHub | Stars stat link now targets the repository root; community "view live graph" link also targets the repository root |
| 13 | Mobile 320px reflow overflow on `/en/` (long eyebrow badge) and `/en/changelog/` (long inline code) | Hero eyebrow badge wraps (`white-space: normal`) and `.dcm-hero__copy` gets `min-width:0`; inline code/long links `overflow-wrap:anywhere`; WCAG 1.4.10 reflow test added |

---

## 3. Phase 5.3 — Responsive Test Report

Spec file: [tests/e2e/responsive.spec.ts](../tests/e2e/responsive.spec.ts).

- **Viewports**: Mobile `375×812`, Tablet `768×1024`, Laptop `1024×768`, Desktop `1440×900`. Plus WCAG 1.4.10 reflow checks at `320×640` for 8 core pages (§4).
- **Pages tested (each viewport)**: `/en/`, `/zh-cn/`, `/en/features/`, `/zh-cn/features/`, `/en/docs/quick-start/`, `/zh-cn/docs/sync-guide/`, `/en/developers/architecture-overview/`, `/en/changelog/`, `/zh-cn/changelog/`, `/en/community/`.
- **Results per viewport**:
  - **No horizontal page overflow** on all 10 pages at all 4 viewports (`document.documentElement.scrollWidth <= innerWidth + 1`); report includes offender selectors on failure.
  - **Header navigation mode**: at `>=1024px` inline nav visible and menu button hidden; below 1024px nav hidden, menu button visible, opens `#mobile-nav-dialog` with links, closes on Escape and returns focus.
  - **Footer**: grid columns collapse 4 → 2 → 1 at `1024`/`768`/`375` as specified; no overflow.
  - **Search dialog**: fits within viewport (x/y/right/bottom bounds) at all four sizes and does not widen the page.
  - **Docs layout**: `>=1024px` sticky sidebar visible, drawer trigger hidden; below 1024px trigger visible, desktop sidebar hidden, drawer dialog opens/closes with Escape and focus restoration.
  - **Tables**: component tables (`.table-scroll`) and Markdown tables (`.prose table`) keep `overflow-x: auto` and stay inside the viewport at all sizes; scrollable regions receive `tabindex="0"` when they actually overflow (keyboard access).
  - **Code blocks**: `<pre>` blocks use internal horizontal scrolling and stay inside page width at all viewports.
  - **Touch targets (375px)**: header menu button, search button, locale switcher, theme trigger are ≥ `44×44px`; every mobile nav link is ≥ `44px` tall.
- **Limitations**: visual inspection is automated through screenshots for key states (changelog top/first release in light desktop and dark mobile, docs table at 1024, home mobile); no real-device or Safari/Firefox rendering was performed.

---

## 4. Phase 5.4 — Accessibility Audit Report

Spec files: [tests/e2e/a11y.spec.ts](../tests/e2e/a11y.spec.ts), [tests/e2e/keyboard.spec.ts](../tests/e2e/keyboard.spec.ts).

### 4.1 Automated axe-core (WCAG 2.1 AA tags)

- Engine: `@axe-core/playwright@4.14.1` / `axe-core@4.14.1`; tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`.
- Scanned: 9 pages (`/en/`, `/zh-cn/`, `/en/features/`, `/en/docs/introduction/`, `/en/docs/sync-guide/`, `/en/developers/architecture-overview/`, `/en/changelog/`, `/zh-cn/changelog/`, `/en/community/`) × Light and Dark themes = **18 scans**, plus **2 scans with the search dialog open** (Light/Dark) = **20 automated scans**.
- Result: **0 violations of any impact (including 0 critical / 0 moderate / 0 minor reported by axe for those tags)** in the final run; a separate full audit across the 18 page/theme combinations collected zero violations. Earlier rounds found and fixed the issues listed in §2 and the search-dialog `nested-interactive` case.
- Automated assertions enforced in the suite: **0 critical/serious** WCAG 2.1 AA violations (matching `QUALITY-STANDARDS.md` G9); the final state actually reaches 0 total axe violations for those tags.

### 4.2 Manual / scripted keyboard and interaction verification

| Check | Method | Result |
| --- | --- | --- |
| Skip link is first Tab stop, visible, shows focus outline, moves focus to `#main-content` | Playwright keyboard sequence + focus/outline assertions | PASS |
| Theme menu keyboard open, ArrowDown/ArrowUp wraparound, Escape close, focus returns | Playwright keyboard test | PASS |
| Search dialog focus trap across 10 Tab presses; Escape closes and restores focus to trigger | Playwright keyboard test | PASS |
| Homepage Tabs: ArrowRight/Home/End move focus and selection, panel visibility follows | Playwright keyboard test | PASS |
| Copy button: click copies snippet to clipboard, label announces "Copied" | Playwright click + clipboard read | PASS |
| Mobile nav dialog keyboard: Enter opens, focus inside, Escape closes, focus returns | Playwright keyboard test (375px) | PASS |
| Docs sidebar drawer keyboard: Enter opens, focus inside, Escape closes, focus returns | Playwright keyboard test (375px) | PASS |
| Heading structure: exactly one H1 and no skipped heading levels on 10 pages (including 404 and both changelog locales) | DOM evaluation test | PASS |
| Images: every `<img>` has an `alt` attribute | DOM evaluation test | PASS |
| Reflow (WCAG 1.4.10 proxy): no horizontal overflow at 320 CSS px on 8 core pages | Playwright 320×640 test | PASS |

### 4.3 Manual observations / limits (not a certification)

- Automated axe + scripted keyboard tests **do not prove full WCAG 2.1 AA conformance**. Not performed: real screen-reader sessions (NVDA/JAWS/VoiceOver), 200% browser-zoom inspection, Windows High Contrast, zoomed text-only mode, and real-device touch testing. These remain open manual-verification items.
- Keyboard/mouse operation was verified in Chromium via scripted tests; only Chromium is automated in CI (`Firefox`/`WebKit` not covered).
- Release content displayed on the changelog is upstream-authored Markdown (rendered through the sanitizer); semantic quality of that upstream text is outside website control.

---

## 5. Phase 5.5 — Performance & SEO Report

### 5.1 Performance (lab, local static server, Chromium)

Spec: [tests/e2e/performance.spec.ts](../tests/e2e/performance.spec.ts); raw reports in `test-results/phase5-assets.json` and `test-results/phase5-lab-metrics.json` (git-ignored).

**Asset inventory (final build, 198 files / 5,079,967 bytes total)**

| Item | Value |
| --- | --- |
| HTML files | 66 files, 2,904,939 bytes total; largest: `zh-cn/changelog/index.html` 419,334 B, `en/changelog/index.html` 419,139 B, `en/index.html` 52,850 B |
| Client JS under `_astro/` | 5,916 B raw / 2,473 B gzip |
| CSS under `_astro/` | 33,546 B raw / 7,003 B gzip |
| Images (incl. SVG) | 594,667 B total; largest `og-cover.png` 103,038 B, community contributor SVGs ~70.6 KB each |
| Pagefind index | 1,514,048 B (grew with the full 30-release Changelog content) |
| Font files / `@font-face` rules | 0 / 0 (system font stack, no web-font loading) |
| Source maps | 0 (and no `sourceMappingURL`) |
| Third-party requests during load | 0 |

**Lab Core Web Vitals proxies** (single local run; HTTP over 127.0.0.1; not field data):

| Route | TTFB | FCP | LCP | CLS | Transfer | JS transfer | CSS transfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/en/` | 19 ms | 192 ms | 192 ms (h1) | 0 | 161,549 B | 6,216 B | 28,997 B |
| `/zh-cn/` | 5 ms | 108 ms | 108 ms (h1) | 0 | 164,709 B | 6,216 B | 28,997 B |
| `/en/docs/quick-start/` | 5 ms | 68 ms | 68 ms (p) | 0 | 35,111 B | 6,216 B | 27,570 B |
| `/en/changelog/` | 3 ms | 380 ms | 380 ms (p) | 0 | 29,362 B | 6,216 B | 21,821 B |

- Assertions enforced in the suite: `_astro` JS ≤ 100 KB, CSS ≤ 150 KB (raw), no font files, no `@font-face`, no source maps, zero third-party requests; lab `LCP ≤ 2500 ms`, `CLS ≤ 0.1`, `TTFB ≤ 800 ms` on the four measured routes — all passed.
- **Not measured**: field Core Web Vitals (site is not deployed), INP/TBT interaction latency, slow-4G/CPU-throttled profiles, image lazy-loading behaviour after deploy. The Changelog pages are the heaviest HTML (~419 KB each due to the maintainer-approved full 30-release bodies); lab LCP is 380 ms in the final local run (timings vary slightly between runs), but real-world performance should be re-measured after deployment. No image compression beyond existing repo assets was performed (no new images added; `og-cover.png` already 103 KB).

### 5.2 Browser / interaction checks already covered in §2–§4

Page loads, JS/CSS footprint, image/font loading, mobile/desktop rendering, no console errors, no failed local requests, and theme/language/search interactions all passed.

### 5.3 SEO checks

Implemented in the extended [check-dist-smoke.mjs](../scripts/check-dist-smoke.mjs) and verified over the whole build:

| Check | Result |
| --- | --- |
| All 66 HTML pages present (`en` 32, `zh-cn` 32, root `index.html`, `404.html`) | PASS |
| Unique `<title>` and unique meta description across all 64 localized pages | PASS |
| Canonical URL exact match (`https://xiajiajun516.github.io/dsh-config-manager-website/<locale>/…`) | PASS |
| Bidirectional `hreflang` trio (`zh-CN`, `en`, `x-default`→EN) exact match per localized page | PASS |
| `og:title`, `og:description`, `og:url`, `og:locale`, `og:image` absolute 1200×630 `og-cover.png`, `og:image:alt`, `twitter:card=summary_large_image`, `twitter:image` | PASS |
| OG PNG signature + 1200×630 dimensions; homepage `SoftwareApplication` JSON-LD | PASS |
| `sitemap-0.xml` localized URL set equals the set of built localized pages (64/64); root URL present; `sitemap-index.xml` present | PASS |
| `robots.txt`: `User-agent: *` + `Sitemap: https://xiajiajun516.github.io/dsh-config-manager-website/sitemap-index.xml` | PASS |
| Build-output security: no external scripts/stylesheets/images, no iframe/object/embed, no inline event handlers, no dangerous URL schemes, no `.map` files/sourceMappingURL | PASS |

---

## 6. Phase 5.6 — External Links & Security Audit Report

### 6.1 External links & resources

- Script: [check-external-links.mjs](../scripts/check-external-links.mjs) (`npm run check:links`), concurrency 6, timeout 15 s, 2 retries on 429/5xx, redirects followed, GET with cancel-after-status. Report: `test-results/external-links.json`.
- **Result: 66 HTML pages, 180 unique external links, 180 passed (2xx/3xx), 0 failed, 0 third-party subresources.**
- Issue found and fixed: GitHub returned **404** for `https://github.com/xiajiajun516/dsh-config-manager/stargazers`; the Stars stat link in `StatsBar.astro` and the community "view live graph" link now point to the repository root. Other 180 links verified at run time (includes all 30 Release links, PR/issue links from release bodies, community/footer links, `dsh-data-dirs`).
- **Limitation**: link checking depends on live network/GitHub availability; a transient 429/5xx is retried twice and then reported as a failure. No allowlist is currently used.

### 6.2 Workflow permissions & Actions pinning (takeover-audit findings addressed)

| Item | Before | After |
| --- | --- | --- |
| `deploy-pages.yml` permissions | `pages: write`, `id-token: write` declared at workflow top level (verify job inherited them) | Top level is `contents: read`; `pages: write` / `id-token: write` only on the `deploy` job |
| Action references | Mutable tags (`@v4`, `@v3`) | Full commit SHAs with version comments |
| `ci.yml` gates | Did not run browser/a11y/external-link checks | Adds Chromium install, `npm run check:links`, `npx playwright test` after build/smoke |
| `deploy-pages.yml` verify job | Did not run browser/a11y/external-link checks | Same additions before artifact upload; `deploy` still `needs: verify-and-build` |
| `sync-releases.yml` | Tags, no changes to snapshot-only commit step | Actions pinned; commit step still only `src/data/{github,releases}.json` |
| Guard enforcement | No SHA/pin or permission-scope checks | `check-ci-gates.mjs` rejects unpinned `uses:` and workflow-level `pages`/`id-token` write; stress cases **ST-37** (unpinned tag rejected) and **ST-38** (workflow-level Pages write rejected); suite now **38/38** |

Pinned versions: `actions/checkout@11d5960a326750d5838078e36cf38b85af677262` (v4.4.0), `actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020` (v4.4.0), `actions/upload-pages-artifact@56afc609e74202658d3ffba0e8f6dda462b719fa` (v3.0.1), `actions/deploy-pages@d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e` (v4.0.5).

**Not verified**: workflows have never been executed on GitHub (no remote, repository `xiajiajun516/dsh-config-manager-website` does not exist; Phase 6 has not started). `.github/dependabot.yml` was added (weekly npm + github-actions updates) but will only become active once the repository is published.

### 6.3 Dependencies

- `npm audit` final: **0 critical / 2 high / 3 moderate / 0 low (5 total)** — `astro@7.5.4` (moderate), `svgo@4.1.0` (moderate), `css-select@6.0.0` (high), `css-what@7.0.0` (moderate), `domutils@3.2.2` (high); all traced exclusively to `astro@7.5.4 → svgo@4.1.0`.
- `npm ls` confirms installed versions: `astro@7.5.4`, `@astrojs/sitemap@3.7.8`, `@astrojs/check@0.9.12`, `pagefind@1.6.0`, `typescript@5.9.3`, `@playwright/test@1.66.1`, `@axe-core/playwright@4.14.1`, `axe-core@4.14.1`, `playwright-core@1.66.1`.
- `spike/svgo-overrides-test` remains **unmerged** per maintainer decision; upstream `svgo@4.1.0` is still latest and `svg/svgo#2349` / PR #2357 remain open/unmerged. Re-audit required before Phase 6; no `npm audit fix --force` used. Phase 5 addendum added to [dependency-security-audit.md](./dependency-security-audit.md).
- The vulnerable `svgo` chain is not invoked by the current build path (no `experimental.svgOptimizer` configured; static images from `public/`), which limits reachability but is **not** a dependency fix.

### 6.4 Data sync security & first full Release sync review

- **Manual first full sync executed** (`npm run sync:github`, not the scheduled workflow): `githubUpdated=false, releasesUpdated=true`; 30 releases written to `src/data/releases.json` (334,557 B; 232,298 body characters), `src/data/github.json` unchanged (stars 469, forks 31, latest `v0.20.0`).
- **Review performed before commit**:
  - Count 30; tags unique; order newest-first; `v0.20.0`→`v0.2.2`; 0 drafts, 0 prereleases; all release URLs `https://github.com/xiajiajun516/dsh-config-manager/releases/tag/...`.
  - Sanitizer scan: 0 bodies containing `<script`, `<iframe>`, `<object`, `<embed`, `javascript:`, `vbscript:`, `data:text/html`, or inline `on*=` handlers; the 2 literal bracketed tokens in upstream text (`<command>`, `<LAN address>`) are escaped by the renderer and never emitted as HTML.
  - Only Markdown constructs required by the current 30 releases: 0 tables, 0 ordered lists, 30 blockquotes, headings (`##`/`###`), unordered lists, code fences, inline code and HTTPS links. Renderer now handles blockquotes and maps release headings to `<h3>` (no heading-level skip after card `<h2>`).
  - Both `/en/changelog/` and `/zh-cn/changelog/` were built and inspected (screenshots in `test-results/screenshots/` during the audit): 30 cards render, full bilingual bodies show with styled blockquotes/headings/lists, no horizontal overflow at 320/375, zebra-free card layout remains readable; first release card shows `v0.20.0` + Latest badge.
  - Automated protections: 27 unit tests pass (including new full-archive integrity test: 30 entries, unique/ordered tags, https URLs, sanitized bodies, GitHub latest release consistency); 137 Playwright tests pass; 180/180 external links pass.
- **First-sync scheduling safeguard**: the full sync was performed manually and reviewed **before any remote repository exists**; the scheduled `sync-releases.yml` workflow has never run and cannot auto-commit until the repository is created in Phase 6. No unreviewed first-sync data can be committed by the workflow in the current state.

---

## 7. Failures, Open Items & Limitations

| # | Item | Status / reason | Required next action |
| --- | --- | --- | --- |
| 1 | **G3 Lint/Format gate not implemented** | Open (pre-existing gap; QUALITY-STANDARDS marked Phase 4–5). No ESLint/Prettier config or CI lint step exists. Not silently waived. | Maintainer decision on lint tooling and dependency approval; implement or formally revise the gate via CHANGE-POLICY/ADR. |
| 2 | **Residual dependency advisories (2 High / 3 Moderate)** | Open. All in `astro → svgo@4.1.0`; override branch unmerged by decision. | Re-audit before Phase 6; prefer upstream `svgo` release (PR #2357) or an explicitly approved temporary override; record exception if waived. |
| 3 | **No remote / GitHub repository / Pages / workflow runs** | Phase 6 not authorized; GitHub API returns 404 for website repo; workflows verified only statically and locally. | Only after Phase 6 approval: create/associate repository, enable Pages, push, observe first CI/deploy. |
| 4 | **Dependabot not active remotely** | `.github/dependabot.yml` added; only takes effect after repository publication. | Verify update PRs after Phase 6 first push. |
| 5 | **Full WCAG 2.1 AA not certified** | Automated axe (0 violations for WCAG A/AA tags on 18 page/theme combos + open search dialog), scripted keyboard/focus/structure tests and 320px reflow checks pass; **no real screen reader, 200% zoom, High Contrast, Firefox/WebKit or real-device testing** was performed. | Manual assistive-technology and cross-browser review as follow-up; do not claim formal certification. |
| 6 | **Lab-only performance data** | Local measurements only (final run LCP 68–380 ms, CLS 0, TTFB 3–19 ms; varies per run); field Core Web Vitals, INP/TBT, slow network/CPU and post-deploy CDN behaviour unverified. The two Changelog pages are ~419 KB HTML each. | Re-measure on the deployed Pages URL in Phase 6; decide whether to compact/collapse older release bodies if real-world LCP/transfer is poor. |
| 7 | **Release Markdown renderer scope** | Supports headings, blockquotes, unordered lists, fences, inline code, bold and HTTPS links; current 30 releases need nothing more (0 tables / 0 ordered lists / 0 images). Future upstream releases with those constructs would render them as plain paragraphs. | Extend the sanitizer/renderer (with tests) if upstream starts using tables/ordered lists/images in release notes. |
| 8 | **`check-main-repo-boundary` in CI** | In CI the sibling main repo is absent, so the live dirty-status comparison is skipped and only workflow/script forbidden-pattern scanning runs (by design). Locally the full guard with baseline passed (6 acknowledged external baseline notes, 0 violations). | Keep in mind when interpreting CI boundary results; no change required unless a CI checkout of the main repo is approved. |
| 9 | **External link checks depend on live network** | 180/180 passed at audit time; GitHub rate-limits or network outages can cause failures, which are retried twice and reported explicitly. | Re-run before deployment; consider an allowlist only with documented justification if a legitimate host blocks automated clients. |
| 10 | **Visual/responsive review is screenshot-assisted, not exhaustive** | Key states inspected (changelog desktop/mobile light/dark, docs table at 1024, mobile home); no Safari/Firefox visual pass; real-device touch not tested. | Optional cross-browser/manual design review before deploy. |
| 11 | **Changelog page weight** | 30 full release bodies make each changelog HTML ~419 KB (3.4× the next largest page); lab load is still fast locally. | Decide with maintainer before/at Phase 6 whether to keep all bodies expanded or add accessible collapsible older releases. |

**No secret or token is stored in the repository; no real user data was added.** All new dependencies are dev-only test tooling approved for Phase 5.

---

## 8. Changes Made in Phase 5

- **Test infrastructure**: `playwright.config.ts`, `tests/e2e/{serve-dist.mjs,helpers.ts,site.spec.ts,language.spec.ts,search.spec.ts,theme.spec.ts,responsive.spec.ts,a11y.spec.ts,keyboard.spec.ts,performance.spec.ts}`; `package.json` scripts/deps; `tsconfig.json` includes the Playwright config; `tests/unit/github.test.ts` expanded to 27 tests.
- **Product fixes (found by browser/a11y tests)**: `SiteHeader.astro` (brand accessible name + small-screen layout, search button label/icon), `SearchModal.astro` (Esc, option markup, nested-interactive), `Dialog.astro` (focus trap), `Dropdown.astro` (keyboard navigation), `LocaleSwitcher.astro` (label in name), `BaseLayout.astro` (skip-link target focus + scrollable-region keyboard access script), `prose.css` (table scroll/focus, link underline/wrapping), `index.astro` (320px eyebrow wrapping), `github.ts`/`ReleaseCard.astro` (blockquote + heading semantics), `StatsBar.astro`/`community.astro` (dead GitHub stargazers URL), `src/data/releases.json` (reviewed full 30-release sync).
- **Quality/security scripts**: `scripts/check-dist-smoke.mjs` extended (exact canonical/hreflang/OG/Twitter, uniqueness, sitemap set equality, robots, build-output security); new `scripts/check-external-links.mjs`; `scripts/guards/check-ci-gates.mjs` (SHA pinning + job-scoped deploy permissions); `scripts/run-stress-test.mjs` ST-37/ST-38 → 38 cases.
- **CI**: `.github/workflows/{ci,deploy-pages,sync-releases}.yml` (pinned SHAs; `ci`/deploy verify run links + Playwright; deploy permissions scoped); `.github/dependabot.yml`.
- **Documentation/governance**: `README.md` added; `AGENTS.md`, `.governance/DECISIONS.md` (ADR-007), `.governance/PRINCIPLES.md`, `.governance/DRIFT-PREVENTION.md`, `architecture/SYSTEM-ARCHITECTURE.md`, `architecture/DIRECTORY-STRUCTURE.md`, `architecture/TECHNOLOGY-DECISIONS.md`, `design/INFORMATION-ARCHITECTURE.md`, `docs/CONTENT-STRUCTURE.md`, `docs/TRANSLATION-POLICY.md`, `quality/QUALITY-STANDARDS.md`, `quality/TESTING-STRATEGY.md`, `quality/SECURITY-POLICY.md`, `quality/RELEASE-POLICY.md`, `quality/GOVERNANCE-STRESS-TEST.md`, `audit/dependency-security-audit.md` updated; this report added. Handover report `audit/dsh-handover-audit.md` committed alongside.
- **Governance checks after documentation changes**: `check-governance.mjs` (7/7, all relative links resolve), guards 8/8, stress 38/38, typecheck 0/0/0 — re-run before commit (see final delivery message for exact outputs).

---

## 9. Final Verification Snapshot (before commit)

- `npm run check:all` exited `0` on the final tree (governance 7/7, guards 8/8, stress 38/38, typecheck 57 files 0/0/0, unit 27/27, build 66 pages, smoke PASS, external links 180/180, Playwright 137/137).
- Working tree contains only the Phase 5 changes (plus the handover audit and this report); no files outside the project were modified; the main repository stays untouched.
- **Not started**: Phase 6 — no remote repository, no Pages configuration, no deploy, no push. This report is the stop point and awaits maintainer review.
- **Maintainer decisions still open**: (a) G3 lint tooling; (b) whether to keep full release bodies expanded given ~419 KB changelog HTML; (c) Phase 6 timing and the pre-Phase-6 SVGO/dependency decision; (d) eventual screen-reader/cross-browser manual verification scope.
