# Dependency Security Audit (`npm audit` — 9 Advisories)

> **Audit Date**: `2026-12-29` · **Source**: Verbatim `npm audit --json` output on `dsh-config-manager-website` (`astro@5.18.2`, `@astrojs/sitemap@3.7.8`, `@astrojs/check@0.9.12`, `pagefind@1.6.0`, `typescript@5.9.3`).
> **Policy**: Zero blind `npm audit fix --force` and zero unapproved major-version framework upgrades without ADR & maintainer review.

## 1. Executive Summary

`npm audit` reports **9 vulnerable package entries** (`1 critical`, `5 high`, `2 moderate`, `1 low`). **All 9 trace up to the single direct dependency `astro@5.18.2`**; the sole npm-suggested fix is a **SemVer-major jump to `astro@7.5.4`** (`isSemVerMajor: true`).

Because this website is a **100% static build (`output: 'static'`)** deployed to GitHub Pages with **zero Node runtime server, zero user-submitted content, zero SSR/server islands, zero AVIF image endpoint, and zero `@astrojs/node` adapter**, most server-side/XSS/SSRF advisories are **not reachable in production**, though several build-time advisories (`sharp`, `esbuild`, `zod`, `svgo`) remain relevant at build/dev time.

## 2. Full 9-Entry Classification Table

| # | Package | Severity | Direct / Transitive | Installed / Affected Range | Key Advisories (GHSA / Summary) | Real Impact on Our Static GitHub Pages Site | Remediation | Upgrade Risk |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `astro` | **Critical** | **Direct** | `5.18.2` (`*`) | `GHSA-26w7-cxv4-gfx2` (critical: RCE via AVIF image optimization), `GHSA-2pvr-wf23-7pc7` (high: SSRF in prerendered error page fetch), `GHSA-8hv8-536x-4wqp` (high: XSS via unescaped slot name), plus moderate/low XSS/base-path/server-island advisories (`GHSA-j687-52p2-xcff`, `GHSA-376h-93r7-7g6f`, `GHSA-98hj-9722-w3j8`, etc.) | **Low–Moderate in practice**: no SSR server, no `@astrojs/node`, no user-supplied AVIF images, no server islands, and no untrusted slot names/spread props. *Note*: `GHSA-j687-52p2-xcff` (`define:vars` `</script>` sanitization) does not apply to our static constant `BASE_PATH` literal in `src/pages/index.astro`. | `astro@7.5.4` (`isSemVerMajor: true`) | **High** — two major versions (`5 → 7`); requires ADR-001 amendment, Content Collections/Zod compatibility check, and full re-testing. |
| 2 | `sharp` | **High** | Transitive (via `astro`) | `0.34.5` (`<=0.35.5-rc.1`) | `GHSA-f88m-g3jw-g9cj` (libvips CVEs), `GHSA-rgj7-g3m4-5g8c` (libheif), `GHSA-wq5f-xc86-pv6w` (librsvg) | **Low**: we copy pre-inspected PNGs/SVGs into `public/images/` (not processed through Astro image optimization). Only triggered if untrusted images are passed to `astro:assets`. | Resolved via `astro@7.5.4` | High (tied to Astro major) |
| 3 | `zod` | **High** | Transitive (via `astro`) | `<4.6.6` | `GHSA-mrhx-c7xc-m3w5` (memory exhaustion on oversized constrained collections) | **Negligible**: only validates our own trusted small git-committed YAML frontmatter files (~66 docs max). | Resolved via `astro@7.5.4` | High (tied to Astro major / Zod v4 API) |
| 4 | `zod-to-ts` | **High** | Transitive (via `astro`) | `<=1.2.0` | Propagated from `zod` (`GHSA-mrhx-c7xc-m3w5`) | **Negligible**: build-time type generation only. | Resolved via `astro@7.5.4` | High (tied to Astro major) |
| 5 | `css-select` | **High** | Transitive (via `astro → svgo`) | `<=6.0.0` | Propagated from `css-what` & `domutils` | **Low**: build-time SVG selector tooling only; no runtime exposure. | Resolved via `astro@7.5.4` | High (tied to Astro major) |
| 6 | `domutils` | **High** | Transitive (via `astro → svgo → css-select`) | `<=4.0.2` | `GHSA-42h4-gpjh-8xhf`, `GHSA-67qx-9g9r-35qr` (ReDoS/CPU/stack on deeply nested untrusted docs) | **Negligible**: static build processes trusted repository-owned files only. | Resolved via `astro@7.5.4` | High (tied to Astro major) |
| 7 | `css-what` | **Moderate** | Transitive (via `astro → svgo → css-select`) | `2.0.0 - 8.0.0` | `GHSA-4x64-245j-54h4`, `GHSA-2xp8-p559-r942`, `GHSA-9j36-46c5-8qff` | **Negligible**: trusted local stylesheets/SVGs only. | Resolved via `astro@7.5.4` | High (tied to Astro major) |
| 8 | `svgo` | **Moderate** | Transitive (via `astro`) | `>=2.0.0` | Propagated from `css-select` / `css-what` | **Negligible**: build-time only; static SVGs in `public/` are served verbatim. | Resolved via `astro@7.5.4` | High (tied to Astro major) |
| 9 | `esbuild` | **Low** | Transitive (via `astro`) | `0.27.3 - 0.28.0` | `GHSA-g7r4-m6w7-qqqr` (arbitrary file read when running dev server on Windows) | **Low (dev-only)**: applies only when `astro dev` runs on Windows and listens/is reached by an untrusted caller. Bind dev server strictly to localhost (default); never expose dev server to LAN. | Resolved via `astro@7.5.4` | High (tied to Astro major) |

## 3. Recommended Decision Options (For Maintainer Approval)

- **Option A (Recommended after Phase 4C–4D stabilization, before Phase 6 deploy)**: Run a controlled **ADR-backed Astro 5 → 7 upgrade branch** (check `@astrojs/sitemap`, `@astrojs/check`, Content Collections Zod v4 changes, Shiki, and Pagefind), verifying 100% pass across all guards, unit tests, builds, and Playwright E2E before merging.
- **Option B (Temporary Phase 4–5 acceptance)**: Keep `astro@5.18.2` pinned during Phase 4C–4D content authoring while enforcing strict rules (static output only, zero `astro:assets` untrusted inputs, localhost-only `astro dev`, sanitized release Markdown, Dependabot enabled in Phase 5).

**Action taken in Phase 4B**: Zero blind upgrades executed. Awaiting maintainer preference (Option A vs Option B) prior to Phase 6.
