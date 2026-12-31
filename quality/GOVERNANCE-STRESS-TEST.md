# Governance Stress Test Specification

> **Phase 3 Deliverable** · Implements **ADR-006 (`Accepted`)**.
> Verifies that project governance rules **actually catch realistic violations** before Phase 4 formal website development begins — not merely that markdown files exist.

## 1. Automated Guard Suite (`scripts/guards/`)

All 8 guards are zero-dependency Node ESM CLI scripts returning exit code `0` on compliance and `1` with explicit diagnostics on violation:

| # | Governance Domain | Guard Script | What It Automatically Enforces |
| ---: | --- | --- | --- |
| 1 | **Design Token Violations** | `scripts/guards/check-design-tokens.mjs` | Blocks raw `#hex`, `rgb()`, `rgba()`, `hsl()`, `hsla()` literals in `.css`/`.astro` files outside `tokens.css`. |
| 2 | **Bilingual Completeness** | `scripts/guards/check-bilingual-parity.mjs` | Blocks single-language content pages, mismatched `sourceHash` pairs across `zh-cn`/`en`, and missing/empty keys in `src/i18n/ui.ts`. |
| 3 | **Document Structure & Metadata** | `scripts/guards/check-content-standards.mjs` | Blocks non-`kebab-case` filenames, missing/invalid frontmatter (`title`, `description`, `lang`, `section`, `order`, `status`, `lastVerified`, `sourceRef`, `sourceHash`), body H1 headings, skipped heading levels (`##`→`####`), and unlabeled code fences. |
| 4 | **Component Reuse Norm** | `scripts/guards/check-component-reuse.mjs` | Blocks unregistered `.astro`/`.tsx` files inside `src/components/ui/` (must be in `design/COMPONENT-CONTRACTS.md` allowlist) and blocks inline `style="..."` color/font/spacing hacks inside `pages/` or `components/sections/`. |
| 5 | **ADR Decision Constraints** | `scripts/guards/check-adr-constraints.mjs` | Blocks missing required ADR fields (10 fields), invalid ADR statuses, deleted historical ADR IDs (gaps in `ADR-001..ADR-NNN`), and unapproved core stack packages in `package.json` (`next`, `nuxt`, `vitepress`, `docusaurus`, `tailwindcss`, `@astrojs/starlight`, `vue`, `svelte`, etc.). |
| 6 | **Main Repository Read-Only Boundary** | `scripts/guards/check-main-repo-boundary.mjs` | Blocks dirty/modified git status in `../dsh-config-manager` (or any delta beyond a SHA-256-pinned `--baseline` external-session snapshot in `.governance/external-main-repo-baseline.json`) and blocks forbidden main-repo write commands (`gh repo edit`, `homepageUrl` mutation, `git push` to main repo, `rm -rf`) inside website scripts and workflows. |
| 7 | **Feature Truthfulness** | `scripts/guards/check-feature-truthfulness.mjs` | Blocks `TODO`/`TBD`/`FIXME`/`lorem ipsum` placeholders, unverified Discord links (`discord.com/invite` and any `discord.gg/` invite except allowlisted `https://discord.gg/bQRM3YVTKw` per `ADR-016`), unapproved npm download badges/endpoints (`img.shields.io/npm/dm`, `api.npmjs.org/downloads`), stale upstream `"5 model tools"` / `"5 个模型工具"` drift, and claiming known `Planned` features (`schema v2`, `streaming sync`) as `implemented`/`shipped`. |
| 8 | **CI Quality Thresholds** | `scripts/guards/check-ci-gates.mjs` | Blocks `continue-on-error: true` bypassing verification, blocks `permissions: write-all`, verifies CI workflows run required gates (governance, lint, typecheck, build, test, translations, tokens), verifies deploy workflows declare `needs:` depending on verification, rejects unpinned action references (must be a full 40-character commit SHA), rejects workflow-level `pages: write` / `id-token: write` (must be scoped to the deploy job), requires a git-pushing workflow to either open a PR or dispatch `deploy-pages.yml` with `actions: write` (a `GITHUB_TOKEN` push does not trigger workflows), and requires `persist-credentials: false` on verification checkouts. |

## 2. Adversarial Stress-Test Execution

Executed via:
```bash
node scripts/run-stress-test.mjs
```

The harness generates isolated temporary fixtures (inside `os.tmpdir()`, deleted in `finally`) representing both **deliberate rule violations (must exit `1`)** and **compliant baseline fixtures (must exit `0`)** across all 8 domains, plus live checks against the actual website and read-only main repositories. Phase 5 adds supply-chain cases ST-37 (unpinned action tag) and ST-38 (workflow-level Pages write permissions); Phase 5.1 adds ST-39 (CI workflow missing the mandatory lint / G3 gate); Phase 6 adds ST-40 (automated git push without a deploy dispatch), ST-41 (deploy dispatch without `actions: write`) and ST-42 (compliant sync dispatch plus hardened checkout), bringing the suite to **42 cases** (`ADR-016` adds ST-43 allowlisted official Discord invite PASS and ST-44 tampered Discord suffix FAIL, bringing the suite to **44 cases**). Results are recorded in [`audit/phase-5-audit.md`](../audit/phase-5-audit.md), [`audit/phase-5.1-audit.md`](../audit/phase-5.1-audit.md) and the [Phase 6 execution report](../audit/phase-6-audit.md) (the Phase 3 record remains in [`audit/governance-stress-test-report.md`](../audit/governance-stress-test-report.md)).

## 3. Rules That Cannot Be Fully Automated (Manual Review Required)

The following governance rules require human/maintainer judgment and MUST be reviewed explicitly at every PR/release checkpoint:

| Rule | Reason Not Fully Automatable | Required Manual Review Criterion |
| --- | --- | --- |
| **Semantic translation quality** | Scripts detect missing files/keys/`sourceHash` drift, not stiff phrasing or subtle technical mistranslations. | Native-readable ZH & EN matching [`docs/DOCUMENTATION-STANDARDS.md`](../docs/DOCUMENTATION-STANDARDS.md) §9 glossary. |
| **Visual hierarchy, taste & spacing balance** | Token guards block illegal colors, but cannot judge composition, visual rhythm, or clarity. | Multi-viewport (`375`, `768`, `1024`, `1440`) Light & Dark visual review. |
| **Screenshot privacy / secret exposure** | Raster PNGs cannot be reliably scanned via text regex alone. | Inspect every copied PNG before adding to `public/images/` for API keys, tokens, emails, or local paths. |
| **Nuanced upstream code-to-doc accuracy** | Regex checks catch known drift patterns, not every newly introduced behavioral change in `dsh-config-manager`. | Verify against `src/`, tests, and `CHANGELOG.md` on every upstream release. |
| **Architectural justification & ADR quality** | Scripts check field presence & ID continuity, not whether an engineering trade-off is wise. | Peer/maintainer review verifying alternatives, costs, and re-evaluation triggers. |
| **UI component duplication across layouts** | Filename allowlists block rogue `components/ui/` files, not copy-pasted HTML markup inside pages. | Code review ensuring reused `<Card>`, `<Button>`, `<Alert>`, `<Tabs>` components. |
