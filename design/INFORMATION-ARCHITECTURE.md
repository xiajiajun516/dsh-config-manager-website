# Information Architecture & Page Layout Blueprints

> **Phase 3 Deliverable** · Built strictly from locked tokens in [`DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) and registered components in [`COMPONENT-CONTRACTS.md`](COMPONENT-CONTRACTS.md).
> **Tone**: Modern, calm, restrained engineering clarity (inspired by Linear, Vercel, Raycast, GitBook, Stripe — independent DSH visual identity).

## 1. Global Shell Anatomy

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ [icon] DSH Config Manager   Features Docs Developers Changelog Community  │
│                                      [Search ⌘K] [中文/EN] [Theme] [GH]   │ 64px sticky
├────────────────────────────────────────────────────────────────────────────┤
│                                <main>                                      │
├────────────────────────────────────────────────────────────────────────────┤
│ Product | Docs | Developers | Community (GitHub-only)                      │
│ MIT License · xiajiajun516/dsh-config-manager · Zero tracking · Lang link │ Footer
└────────────────────────────────────────────────────────────────────────────┘
```

- Mobile (`< 768px`): Brand mark + Search icon + Menu drawer trigger (`44×44px` touch targets).

## 2. Homepage (`/<lang>/`) — 8-Section Blueprint

Answers all 7 core product questions cleanly without filler slogans:

| # | Section | Purpose & Content | Components Reused |
| ---: | --- | --- | --- |
| 1 | **Hero** | Headline (what it is), crisp 1–2 line subtitle (what problem it solves), Primary CTA (`Quick Start`) + Secondary CTA (`GitHub`), compact live `StatsBar` (`v0.20.0` · `469 Stars` · `31 Forks` · `MIT` — **zero npm downloads**), copyable **Install `Tabs`** (`DSH UI` / `DSH CLI` / `Rescue CLI`). | `Button`, `StatsBar`, `Tabs`, `CodeBlock`, `Badge` |
| 2 | **Trust & Safety Pillars** | 4 crisp hairline cards: Zero-Secret Default · Dry-Run Preview & Conflict Picker · Auto Snapshot & Rollback · Offline Rescue CLI. | `Card` (`subtle`) |
| 3 | **Core Capabilities Grid** | 6 interactive cards linking to verified `Implemented` feature pages: Backup & Restore, Export/Import & Encryption, Cross-OS & 30-Agent Migration, Remote Sync 2.0, Conversation Rewind & Rescue, Profiles/Market/Space/9 Agent Tools. | `Card` (`interactive`), `Badge` |
| 4 | **Real Product Showcase** | Tabbed showcase of **real main-repo screenshots** (`Home` / `Library` / `Sync` / `Environment`) matched to active locale (`-en.png` / `-zh.png`) with click-to-zoom `Dialog` lightbox + theme-aware `how-it-works` SVG diagram. Zero fabricated screenshots! | `Tabs`, `AssetPicture`, `Dialog` |
| 5 | **4-Persona Pathways** | 4 concise cards routing Ordinary Users → Quick Start, Advanced Users → Sync & Migration, Developers → Architecture & Contracts, Contributors → Community & Contributing. | `Card` (`interactive`) |
| 6 | **Quick Start Flow (3 Steps)** | Export → Preview & Resolve → Restore / Sync paired with theme-aware `migration-flow` / `quick-start` SVG diagram + CTA to `/<lang>/docs/quick-start/`. | `AssetPicture`, `Button` |
| 7 | **Latest Release & Compatibility Strip** | Shows latest verified release tag & date from `github.json`, link to `/<lang>/changelog/`, MIT license, DSH compatibility range (`>=0.1.0-rc.6 <0.5.0-0`), Node range (`^22.19.0 \|\| >=24.0.0`). | `Alert` (`info`) or compact surface strip, `Badge` |
| 8 | **Community CTA** | Clean closing band pointing strictly to verified GitHub channels (Repo, Issues, Discussions, Security Advisories — **no Discord**). | `Button`, `Card` |

## 3. Features Index & Detail Pages (`/<lang>/features/...`)

- **Index (`/features/`)**: Brief 1-line intro + 6 structured capability cards showing `Implemented` status badge (Sync card notes `Partial` v2 diff/restore UI transparently) + concise CLI/GUI entrypoint summary.
- **Detail (`/features/<slug>/`)**: Uses `DocsLayout` (shared reading shell):
  1. Breadcrumbs + Status `Badge` + H1 (`title`) + lead description
  2. Overview
  3. Applicable Scenarios
  4. How to Use (`Tabs` switching **DSH UI** / **CLI** / **Agent Tool** where applicable)
  5. Verified Limitations (`Alert` `warning` where safety-critical)
  6. Security & Precautions
  7. Related Documentation + `lastVerified` / `sourceRef` footer

## 4. Docs & Developer Portal Layout (`/<lang>/docs/...` & `/<lang>/developers/...`)

Three-column responsive reading layout (`DocsLayout`):

```text
┌───────────────────┬────────────────────────────────────┬──────────────────┐
│ Sidebar (260px)   │ Breadcrumbs                        │ On this page     │
│ Grouped sections  │ H1 (from frontmatter title)        │ (TOC, 220px)     │
│ Active highlighted│ Status badge · Verified date       │ Active H2/H3     │
│                   │ Prose (max 72ch, line-height 1.65) │                  │
│ Collapses < lg    │ ────────────────────────────────── │ Hidden < xl      │
│                   │ ← Prev              Next →         │                  │
│                   │ Source: src/... · v0.20.0          │                  │
└───────────────────┴────────────────────────────────────┴──────────────────┘
```

- Docs sidebar groups: **Getting Started** (`introduction`, `installation`, `quick-start`, `basic-usage`), **Core Guides** (`backup-guide`, `restore-guide`, `import-export-guide`, `migration-guide`, `sync-guide`, `offline-cli-guide`), **Safety & Help** (`security-guide`, `troubleshooting`, `faq`).
- Developer sidebar groups: **Architecture** (`architecture-overview`, `project-structure`), **Getting Involved** (`development-setup`, `contributing`), **Specifications** (`contracts-and-formats`, `agent-tools`, `extensions-and-plugins`), **Quality & Release** (`testing-guide`, `release-process`).

## 5. Changelog Index & Release Detail Pages (`/<lang>/changelog/`, `/<lang>/changelog/<tag>/`)

- **Index (`/<lang>/changelog/`)**: page header + sync count/timestamp + latest-version context; compact chronological `ReleaseCard` summary timeline driven by `src/data/releases.json` metadata + the curated locale digest in `src/data/release-summaries.json` (version tag, publication date, localized summary, up to four key updates, `Latest` / `Pre-release` badges, link to the full detail page and `View on GitHub ↗`). English digests contain no untranslated Chinese; see [`docs/RELEASE-SUMMARIES.md`](../docs/RELEASE-SUMMARIES.md).
- **Release detail (`/<lang>/changelog/<tag>/`)**: one static page per release per locale (30 per locale at `2026-12-29`); breadcrumbs, H1 = release tag, full sanitized bilingual release body, `Latest` / `Pre-release` badges, GitHub Release link, newer/older release navigation and "Back to changelog"; inherits canonical/`hreflang`/Open Graph metadata and sitemap inclusion; Pagefind indexes the full body.
- Graceful fallback `Alert` if `status === "unavailable"` linking directly to GitHub Releases. The legacy index URL `/<lang>/changelog/` is preserved and remains the changelog entry point.

## 6. Community Hub Page (`/<lang>/community/`)

- **Verified GitHub-Only Cards** (zero Discord links):
  1. GitHub Repository (`https://github.com/xiajiajun516/dsh-config-manager`)
  2. Discussions (`.../discussions`)
  3. Bug Report (localized template: `bug_report.yml` / `bug_report.en.yml`)
  4. UI Issue (localized template: `ui_bug.yml` / `ui_bug.en.yml`)
  5. Feature Request (localized template: `feature_request.yml` / `feature_request.en.yml`)
  6. Private Security Advisory (`.../security/advisories/new`)
  7. Contributing Guide (links to `/<lang>/developers/contributing/`)
- **Project History Visuals**: Theme-aware `star-history-{light,dark}.svg` and `contributors-{light,dark}.svg` attributed to main repository assets (with `alt` text and fallback link to GitHub graphs).

## 7. Asset Provenance & Honesty Plan (Phase 4 Copy Targets)

| Main Repo Source (`../dsh-config-manager/`) | Website Target (`public/images/`) | Used On | Type |
| --- | --- | --- | --- |
| `icon.svg` | `favicon.svg` & `brand-icon.svg` | Header, Hero, Favicon, OG | Official logo |
| `assets/screenshot-overview-{en,zh}.png` | `screenshots/overview-{en,zh}.png` | Home Showcase, `basic-usage` | **Real screenshot** |
| `assets/screenshot-backups-{en,zh}.png` | `screenshots/backups-{en,zh}.png` | Home Showcase, `backup-restore` | **Real screenshot** |
| `assets/screenshot-sync-{en,zh}.png` | `screenshots/sync-{en,zh}.png` | Home Showcase, `sync` | **Real screenshot** |
| `assets/screenshot-profiles-{en,zh}.png` | `screenshots/profiles-{en,zh}.png` | Home Showcase, `ecosystem` | **Real screenshot** |
| `assets/migration-flow-{en,zh}-{light,dark}.svg` | `diagrams/migration-flow-*.svg` | Home Quick Start, `migration` | Official diagram |
| `assets/how-it-works-{en,zh}-{light,dark}.svg` | `diagrams/how-it-works-*.svg` | Home Showcase, `introduction` | Official diagram |
| `assets/quick-start-{en,zh}-{light,dark}.svg` | `diagrams/quick-start-*.svg` | `quick-start` | Official diagram |
| `assets/import-preview-{en,zh}-{light,dark}.svg` | `diagrams/import-preview-*.svg` | `export-import` | Official diagram |
| `assets/star-history-{light,dark}.svg` | `community/star-history-*.svg` | `community` | Official chart |
| `assets/contributors-{light,dark}.svg` | `community/contributors-*.svg` | `community` | Official chart |

**Hard visual honesty rule**: Check every PNG visually before copying in Phase 4 to confirm zero leaked secrets/private paths. If any interactive illustrative mockup is added later, render a visible `Badge` (`Demo · Illustrative` / `演示 · 非真实截图`).
