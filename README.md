# DSH Config Manager — Official Website

Bilingual (`zh-CN` / `en`) official website for **DSH Config Manager**: product overview, documentation, developer portal, changelog and community hub. Built with Astro 7, TypeScript (`strict`), Content Collections, layered `--dcm-*` CSS tokens and Pagefind; hosted on GitHub Pages under `/dsh-config-manager-website/`.

## Requirements

- Node.js `^22.23.4 || >=24.0.0` (CI uses Node 24)
- npm (uses `package-lock.json`)
- Chromium for browser tests: `npx playwright install chromium` (CI: `npx playwright install --with-deps chromium`)

## Local development

```bash
npm ci
npm run dev          # Astro dev server
npm run build        # astro build + Pagefind index -> dist/
npm run preview      # preview the production build
```

## Verification commands

| Command | Purpose |
| --- | --- |
| `npm run check:governance` | Governance file, link, token, component and ADR integrity |
| `npm run check:guards` | 8 deterministic governance guards |
| `npm run check:stress` | Adversarial stress suite for all guards (42 cases) |
| `npm run lint` | G3 ESLint gate (`eslint . --max-warnings=0`; zero warnings allowed) |
| `npm run typecheck` | `astro check && tsc --noEmit` |
| `npm test` | Unit tests (`node:test`) for routing, GitHub data, search, theme, navigation |
| `npm run test:e2e` | Build + Playwright E2E, responsive, axe-core WCAG 2.1 AA, keyboard and performance checks |
| `npm run check:links` | Verifies external links in `dist/` and rejects third-party subresources |
| `node scripts/check-dist-smoke.mjs` | Built output, SEO/OG, sitemap, robots, build-output security and subpath HTTP smoke check |
| `npm run check:all` | Full local gate ladder (governance, guards, stress, lint, typecheck, unit, build, smoke, links, browser tests) |
| `npm run sync:github` | Refresh `src/data/{github,releases}.json` from GitHub (first full sync requires manual review) |

Browser test artifacts are written to `playwright-report/` (HTML, git-ignored) and `test-results/` (`results.json`, `phase5-assets.json`, `phase5-lab-metrics.json`, `external-links.json`).

Current verified status and open findings are recorded in [`audit/phase-6-audit.md`](audit/phase-6-audit.md), [`audit/phase-5.2-audit.md`](audit/phase-5.2-audit.md), [`audit/phase-5.1-audit.md`](audit/phase-5.1-audit.md) and [`audit/phase-5-audit.md`](audit/phase-5-audit.md); the Phase 6 decision brief is [`audit/phase-6-deployment-decisions.md`](audit/phase-6-deployment-decisions.md) and the read-only takeover audit lives in [`audit/dsh-handover-audit.md`](audit/dsh-handover-audit.md).

## Project rules

Read [`AGENTS.md`](AGENTS.md) before making changes. Key boundaries:

- `xiajiajun516/dsh-config-manager` is strictly read-only from website work.
- Every user-facing page/string ships in both Simplified Chinese and English.
- No fabricated features, flags, metrics or screenshots; facts follow [`docs/SOURCE-OF-TRUTH.md`](docs/SOURCE-OF-TRUTH.md).
- Reuse existing components and `--dcm-*` tokens; governance, quality and security changes follow [`.governance/CHANGE-POLICY.md`](.governance/CHANGE-POLICY.md).

## Documentation map

- [AGENTS.md](AGENTS.md) — task entry point and hard boundaries
- [PROJECT-CHARTER.md](.governance/PROJECT-CHARTER.md) · [PRINCIPLES.md](.governance/PRINCIPLES.md) · [AGENT-RULES.md](.governance/AGENT-RULES.md) · [CHANGE-POLICY.md](.governance/CHANGE-POLICY.md) · [DECISIONS.md](.governance/DECISIONS.md) · [DRIFT-PREVENTION.md](.governance/DRIFT-PREVENTION.md)
- [SYSTEM-ARCHITECTURE.md](architecture/SYSTEM-ARCHITECTURE.md) · [SITE-SITEMAP.md](architecture/SITE-SITEMAP.md) · [DATA-SYNC-ARCHITECTURE.md](architecture/DATA-SYNC-ARCHITECTURE.md) · [DIRECTORY-STRUCTURE.md](architecture/DIRECTORY-STRUCTURE.md) · [TECHNOLOGY-DECISIONS.md](architecture/TECHNOLOGY-DECISIONS.md)
- [DESIGN-SYSTEM.md](design/DESIGN-SYSTEM.md) · [UI-COMPONENTS.md](design/UI-COMPONENTS.md) · [ACCESSIBILITY.md](design/ACCESSIBILITY.md) · [RESPONSIVE-RULES.md](design/RESPONSIVE-RULES.md)
- [QUALITY-STANDARDS.md](quality/QUALITY-STANDARDS.md) · [TESTING-STRATEGY.md](quality/TESTING-STRATEGY.md) · [SECURITY-POLICY.md](quality/SECURITY-POLICY.md) · [RELEASE-POLICY.md](quality/RELEASE-POLICY.md)
- [RELEASE-SUMMARIES.md](docs/RELEASE-SUMMARIES.md) — provenance and maintenance of localized Release summaries/highlights

## Deployment

GitHub Pages deployment is defined in [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) and runs only after the verification job (governance, guards, stress, lint, typecheck, unit tests, build, smoke, external links, Playwright/axe tests) succeeds. When the scheduled release sync commits changed snapshots, it dispatches this workflow explicitly, because a push made with `GITHUB_TOKEN` does not trigger push-based workflows. The `Protect main` ruleset blocks deletion and force-push; PRs run CI but are not mandatory for direct pushes on this user-owned repository (ADR-013).

## License

MIT — see [LICENSE](LICENSE).
