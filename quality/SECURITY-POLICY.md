# Security Policy — DSH Config Manager Website

> Defines security hygiene for the website repository, CI/CD pipelines, external integrations, and vulnerability reporting.

## 1. Repository & Secrets Hygiene

- **Zero secrets in git**: Never commit GitHub PATs, npm tokens, API keys, cookies, or `.env` files.
- `.gitignore` excludes `.env`, `.env.*`, temporary outputs, and local scratch files.
- All CI workflows run solely with GitHub-provided short-lived `${{ secrets.GITHUB_TOKEN }}`.

## 2. GitHub Actions Least Privilege

- Declare explicit top-level `permissions: contents: read` on CI verification workflows.
- Grant `pages: write` and `id-token: write` **only** to the dedicated deploy job in `deploy-pages.yml` (never at workflow top level; enforced by `scripts/guards/check-ci-gates.mjs`).
- Grant `contents: write` and `actions: write` **only** to the scheduled sync workflow, the sole workflow allowed to push snapshot data; it may push only `src/data/{github,releases}.json` after its tests and then dispatches `deploy-pages.yml` via `workflow_dispatch` (a `GITHUB_TOKEN` push does not trigger push-based workflows). The `Protect main` ruleset blocks deletions and force-pushes only; it has no PR rule, no required status checks and no bypass actors, because required checks and a GitHub Actions bypass are not usable for the sync bot on a user-owned repository (ADR-013). Pull requests still run CI and are recommended for human changes; the deploy verification remains the publication gate. Verification checkouts use `persist-credentials: false`.
- Pin every GitHub Action to a full 40-character commit SHA with a version comment (enforced by `scripts/guards/check-ci-gates.mjs`, stress cases ST-37/ST-38).
- Validate untrusted PR code in isolated jobs with read-only tokens; never expose write permissions to fork PRs.

## 3. Supply-Chain & Dependency Security

- `.github/dependabot.yml` configures weekly updates for the `npm` and `github-actions` ecosystems; remote PR automation becomes active once the repository is published in Phase 6.
- Run `npm audit --omit=dev` review on dependency changes and resolve high/critical vulnerabilities promptly.
- **Documented exception (Phase 6, ADR-012)**: `npm audit` reports 2 High + 3 Moderate advisories in the build-time `astro → svgo@4.1.0` chain with no fixed upstream release as of 2026-12-29. The Phase 6 deployment is approved under a time-boxed exception: never enable `experimental.svgOptimizer` or feed untrusted SVG/CSS to the optimizer while unresolved; keep Dependabot alerts/security updates and secret scanning/push protection enabled; re-audit on dependency changes and upstream releases; review by `2027-01-31`. `spike/svgo-overrides-test` remains unmerged. See `audit/dependency-security-audit.md` and ADR-012.
- Keep client-side third-party scripts at **zero**: no external analytics trackers, ad tags, unvetted CDN scripts, or runtime font trackers.

## 4. Content & Rendering Safety

- GitHub Release markdown (`body`) synced from upstream MUST be safely rendered/sanitized so malicious HTML or `<script>` payloads cannot execute in visitor browsers.
- `localStorage` usage is strictly limited to non-sensitive UI preferences (`dcm-lang`, `dcm-theme`), always wrapped in `try/catch` to handle strict privacy modes safely.
- External links opening in new tabs use `rel="noopener noreferrer"`.
- Copy no real API keys, tokens, or private user filesystem paths into documentation examples or screenshots.

## 5. Reporting a Vulnerability

- **Plugin / CLI vulnerabilities** in `dsh-config-manager`: Report privately via the main repository's Security Advisory flow:
  `https://github.com/xiajiajun516/dsh-config-manager/security/advisories/new` (see upstream `SECURITY.md`).
- **Website vulnerabilities** (XSS, workflow injection, broken access): Report privately via GitHub Security Advisories on the website repository once published (never post PoC exploit details in public issues).
