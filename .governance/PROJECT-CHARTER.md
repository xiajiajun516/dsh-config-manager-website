# Project Charter — DSH Config Manager Official Website

> **Status**: Active · **Effective**: 2026-12-29 · **Charter Lock**: Ordinary development tasks MUST NOT modify this charter. Changes require a formal ADR in [`.governance/DECISIONS.md`](DECISIONS.md) and explicit maintainer approval per [`.governance/CHANGE-POLICY.md`](CHANGE-POLICY.md).

## 1. Product Positioning

The official website for **DSH Config Manager** (`xiajiajun516/dsh-config-manager`) is positioned as:

**Product Website + Documentation + Developer Portal + Community Hub**

It serves as the long-term, trustworthy, bilingual official entry point for DSH Config Manager — not a disposable marketing landing page. Every claim on the site is grounded in verified source code, tests, releases, and contracts of the main repository.

## 2. Target Users

| Audience | Core Needs | Primary Website Destinations |
| --- | --- | --- |
| **Ordinary Users** | Understand what DSH Config Manager is, install safely, export/import configs, and recover when something breaks. | Home, Quick Start, Installation, FAQ, Troubleshooting |
| **Advanced Users** | Master backup schedules, cross-OS migration, 30-agent imports, Sync 2.0 channels, conflict resolution, and offline rescue CLI. | Features, Backup/Restore/Migration/Sync Guides |
| **Developers** | Understand architecture, module boundaries, contracts (`bundle-format-v1`, `sync-channel-v1`, `dsh.dataDirs`), Agent tools, testing, and release pipeline. | Developer Portal, Architecture Overview, Testing & Release Guides |
| **Contributors & Community** | Report bugs/UI issues, discuss features, review security policy, and contribute code or docs. | Community, Contributing, GitHub Issues/Discussions/Security Advisories |

## 3. Website Responsibilities

The website repository (`dsh-config-manager-website`) owns:

1. Official product presentation and value proposition (grounded in implemented capabilities).
2. Structured, user-friendly bilingual documentation (`zh-CN` and `en`).
3. Developer portal summarizing verified architecture, contracts, CLI, Agent tools, and contribution workflows.
4. Changelog presentation synced from official GitHub Releases of the main repository.
5. Design system, UI component library, SEO metadata, and automated quality/deployment workflows (static bilingual search retired per `ADR-015`).
6. Community entry points verified to be active and accurate.

## 4. Boundary Between Main Repository and Website Repository

| Concern | Main Repository (`xiajiajun516/dsh-config-manager`) | Website Repository (`xiajiajun516/dsh-config-manager-website`) |
| --- | --- | --- |
| Core plugin & CLI code | **Owner** (`src/`, `lib/`, `package.json`) | Read-only consumer |
| Software tests & invariants | **Owner** (`src/**/*.test.ts`, `tests/**`) | Read-only evidence source |
| Software releases & npm publishing | **Owner** (`CHANGELOG.md`, tags, `.github/workflows/publish.yml`) | Read-only display via GitHub Releases sync |
| Internal architecture & contract specs | **Owner** (`docs/architecture/`, `docs/contracts/`, `SECURITY.md`) | Curated, bilingual, user/developer-facing presentation referencing upstream |
| Public marketing, onboarding & tutorials | Minimal `README.md` / `README.zh-CN.md` | **Owner** |
| Website UI, tokens, components, search, SEO | None | **Owner** |
| Website CI/CD & GitHub Pages hosting | None | **Owner** |

**Rule**: Website development MUST NEVER modify files, releases, workflows, docs, or permissions in the main repository without explicit user authorization.

## 5. Supported Languages

- **Simplified Chinese (`zh-CN`)** — served under `/zh-cn/...`
- **English (`en`)** — served under `/en/...` (global fallback for any unsupported browser locale)

Language behavior:
1. First visit on `/` reads browser language preferences; Chinese locales (`zh`, `zh-CN`, `zh-Hans`, etc.) route to `/zh-cn/`, all others route to `/en/`.
2. Manual language switching navigates to the exact counterpart page in the target locale and persists the user's explicit choice (respecting browser storage privacy constraints).
3. Subsequent visits honor the user's saved manual preference over browser defaults.

## 6. Technical Direction

- **Static-first site generator**: Astro 7 with TypeScript (`strict`, Node `^22.23.4 || >=24.0.0`).
- **Content engine**: Astro Content Collections with Markdown/MDX and Zod schema validation.
- **Styling**: Pure layered CSS custom properties (`--dcm-*`) with zero runtime CSS-in-JS framework lock-in and self-hosted `Space Grotesk` / `Inter` fonts (`ADR-014`).
- **Search**: Static Pagefind search retired per `ADR-015` (may be re-evaluated in a future ADR if documentation volume demands it).
- **Hosting & Automation**: GitHub Pages (free tier, subpath `/dsh-config-manager-website/`) deployed via GitHub Actions with least-privilege permissions.

Formal rationale and alternatives comparison live in [`architecture/TECHNOLOGY-DECISIONS.md`](../architecture/TECHNOLOGY-DECISIONS.md) and **ADR-001** in [`.governance/DECISIONS.md`](DECISIONS.md).

## 7. Design Goals

1. **Professional & restrained engineering aesthetic**: Clear hierarchy, calm typography, crisp borders, and purposeful density inspired by Linear, Vercel, Raycast, GitBook, and Stripe — without cloning any of them.
2. **Harmonized brand identity**: Accents derived from the official `icon.svg` palette (blue/emerald gradients), tuned for WCAG 2.1 AA contrast in both Light and Dark themes.
3. **Theme parity**: First-class Light, Dark, and System (default) themes with zero flash of unstyled/wrong-theme content.
4. **Authentic product display**: Zero real screenshots are used on the website (`ADR-014`); all product UI displays are HTML-drawn illustrative interfaces explicitly labeled as illustrative.
5. **Fast & accessible**: Minimal client JavaScript, responsive across Desktop/Laptop/Tablet/Mobile, keyboard-navigable, and WCAG 2.1 AA compliant.

## 8. Explicit Non-Goals

- Purchasing or configuring a paid custom domain during initial phases (free GitHub Pages domain is used).
- Running a dynamic backend server, database, or user authentication system inside the website repository.
- Displaying fabricated metrics, unverified download counts, synthetic benchmarks, or unreleased features as released.
- Allowing unreviewed machine translations to automatically overwrite formal documentation.
- Replacing the main repository's internal technical docs or acting as a second source of truth for implementation details.
- Embedding intrusive analytics, advertising, or third-party tracking scripts.

## 9. Long-Term Direction

- Establish automated drift detection between upstream releases (`xiajiajun516/dsh-config-manager`) and website docs/changelog snapshots.
- Keep content modular so future community guides, interactive migration checklists, or additional locales (with ADR approval) can be added without re-architecting the site.
- Preserve low maintenance overhead so solo maintainers and AI Agents can update documentation cleanly and safely after every release.

## 10. Scope & Verification

- **Scope**: Entire `dsh-config-manager-website` repository and all contributors/Agents operating within it.
- **Enforcement**: Governance review + ADR requirement for charter changes.
- **Verification**: `node scripts/check-governance.mjs` verifies presence and integrity; PR reviews verify compliance against Sections 3–8.
