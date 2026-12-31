# Information Architecture & Page Layout Blueprints

> **Updated per `ADR-014` & `ADR-015`** · Built strictly from locked tokens in [`DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) and registered components in [`COMPONENT-CONTRACTS.md`](COMPONENT-CONTRACTS.md).
> **Tone**: Product-performs engineering clarity — flat tonal blocks, dark focal stage, minimalist single-entry navigation, and HTML-drawn illustrative UI fragments (no real screenshots).

## 1. Global Shell Anatomy

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ [icon] DSH Config Manager   Features Docs Developers Changelog Community  │
│                                                       [中文/EN] [Theme]    │ 66px sticky
├────────────────────────────────────────────────────────────────────────────┤
│                                <main>                                      │
├────────────────────────────────────────────────────────────────────────────┤
│ [icon] Keep your config in your own hands.                                 │
│ DSH Config Manager (display wordmark)                                      │
│ © 2026 DSH Config Manager · MIT License · Illustrative UIs (no screenshots)│ Footer
└────────────────────────────────────────────────────────────────────────────┘
```

- Single entry per destination: each top-level section appears once in the primary header nav; install anchor (`#install`) appears only in the homepage hero.
- No search bar, no `⌘K` modal (`ADR-015`), and no repeated link columns in the footer (`ADR-014`).
- Mobile (`< 768px`): Brand mark + language toggle + theme toggle + menu drawer trigger.

## 2. Homepage (`/<lang>/`) — `product-performs` Blueprint

| # | Section | Purpose & Content |
| ---: | --- | --- |
| 1 | **Hero** | Two-line display headline + concise lead + **3 live interactive export-policy chips** (`Export secrets` auto-enables `scrypt + AES-256-GCM`, plaintext/encrypted toggle, scheduled backup toggle) + dynamic policy sentence + single `Install in DSH ↓` CTA jumping to `#install`. |
| 2 | **How It Works (4-Stage Slider)** | Interactive range/click/keyboard slider across 4 stages (Back up → Move to new machine → Preview & import → Roll back anytime) syncing the left narrative + 3 verified facts with the right dark-stage product fragment. |
| 3 | **Capability List** | Hover / click / `↑↓` selectable list of core capabilities expanding a concise sentence on the accent band. |
| 4 | **Proof Tile Wall** | 4 HTML-drawn illustrative mini UI tiles (Recent backups, Sync channels, Profiles & space, Config market — clearly labeled illustrative) + 6 animated stat counters grounded in verified repo facts. |
| 5 | **Security Boundary Panel** | Key safety invariants and explicit trust boundaries (zero-secret defaults, dry-run preview, atomic rollback, offline rescue). |
| 6 | **Install Section (`#install`)** | Copyable install command block with one-click copy feedback. |
| 7 | **FAQ Accordion** | Single-open smooth accordion answering common installation, backup, encryption, and recovery questions. |

## 3. Features Overview Page (`/<lang>/features/`)

- Showcases the 6 implemented capabilities (Backup & Rollback, Export & Import, Cross-OS Migration, Remote Sync, Rewind & Rescue, Profiles & Ecosystem) with verified descriptions and **6 HTML-drawn `data-ui` illustrative fragments** labeled `Illustrative UI · not a screenshot` (`示意界面 · 非真实截图`).
- No `01–06` numbering, no eyebrow kickers, no real screenshots, and no search CTA.

## 4. Docs & Developer Portal Layout (`/<lang>/docs/...` & `/<lang>/developers/...`)

Three-column responsive reading layout (`DocsLayout`) serving **independent symmetric static URLs** (`/zh-cn/docs/<slug>/`, `/en/docs/<slug>/`, `/zh-cn/developers/<slug>/`, `/en/developers/<slug>/`):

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
- Developer portal (`/developers/`) presents architecture overview, 9 developer docs linking to independent static pages, data contracts, 11 offline CLI commands, and 9 Agent model tools.

## 5. Changelog Index Page (`/<lang>/changelog/`)

- Compact index per `ADR-015`: highlights the latest release + renders the **11 most recent releases** in a clean tonal panel using `src/data/releases.json` metadata and curated bilingual digests in `src/data/release-summaries.json` (see [`docs/RELEASE-SUMMARIES.md`](../docs/RELEASE-SUMMARIES.md)).
- Full 30+ release history links directly to GitHub Releases. The 60 legacy per-release static detail pages (`/[lang]/changelog/[tag]/`) are retired (`ADR-015`).
- Graceful fallback `Alert` if `status === "unavailable"`.

## 6. Community Hub Page (`/<lang>/community/`)

- Clean row-based layout (no boxed cards, no icon squares, no `A/B/C/D` letters, no 1px borders) with GitHub-only channels (Issues, Discussions, Private Security Advisory, Contributing Guide) and scenario-based entry links.
- Community SVG charts (`star-history`, `contributors`) are removed per `ADR-014`.

## 7. Asset Provenance & Honesty Plan (`ADR-014`)

| Source | Website Target (`public/`) | Used On | Type |
| --- | --- | --- | --- |
| Main repo `icon.svg` | `favicon.svg`, `images/brand-icon.svg` | Header, Footer, Favicon | Official brand mark |
| Generated OG banner | `images/og-cover.png` | Open Graph / Twitter Card | Static social image |
| `.tmp/design-prototype/dsh-fonts/*.woff2` | `fonts/space-grotesk.woff2`, `fonts/inter.woff2` | Global typography | Self-hosted SIL OFL fonts |
| `.tmp/design-prototype/icons.svg` | `icons.svg` | UI icons via `Icon.astro` | Icon sprite |

**Hard visual honesty rule**: Zero real screenshots or upstream diagrams are shipped on the site (`ADR-014`). Every HTML-drawn product UI fragment MUST carry a visible illustrative label (`示意` / `Illustrative`).
