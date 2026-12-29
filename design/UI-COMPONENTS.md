# UI Components Registry

> **Locked Component Contract.** Before creating any new UI component, check this registry first. Extend existing primitives rather than duplicating variants or inventing page-local visual dialects.
> All components live under `src/components/ui/` (or `src/components/layout/` for global chrome) and consume **only** `--dcm-*` tokens from [`DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md).

## Component Admission Rule

1. Check if one of the 11 core components below already satisfies the need.
2. Prefer adding a semantic variant prop over creating a parallel component.
3. Any new shared component requires an entry in this document before merge.
4. One-off styling hacks tailored to a single page that break whole-site consistency are prohibited.

---

## 1. Button (`src/components/ui/Button.astro`)

- **Purpose**: Primary/secondary/ghost/danger actions and link buttons (`<a>` when `href` is supplied, `<button>` otherwise).
- **Variants**: `primary` (`--dcm-accent` fill + `--dcm-accent-fg`), `secondary` (`--dcm-bg-elevated` + `--dcm-border`), `ghost` (transparent → `--dcm-bg-muted`), `danger` (`--dcm-danger`).
- **Sizes**: `sm` (32px), `md` (40px default), `lg` (46px); mobile touch target padded to ≥ `44px` when primary tap action.
- **States**: Default, Hover, Active, Disabled (`aria-disabled`), `:focus-visible` ring.
- **Accessibility**: Explicit `type="button"` default for `<button>`; icon-only buttons require `aria-label`.

## 2. Navigation (`SiteHeader.astro`, `DocsSidebar.astro`, `TableOfContents.astro`, `Breadcrumbs.astro`)

- **Purpose**: Consistent orientation across Home, Features, Docs, Developers, Changelog, and Community.
- **SiteHeader (`src/components/layout/SiteHeader.astro`)**: Sticky `64px` height, translucent surface with `1px` `--dcm-border` bottom line; left brand (`icon.svg` + wordmark), center 6 locked nav links, right utilities (Search trigger, Locale switcher, Theme dropdown, GitHub link, mobile menu button).
- **DocsSidebar (`src/components/docs/DocsSidebar.astro`)**: `260px` desktop rail, active item highlighted with `--dcm-accent-subtle` + `--dcm-accent` (`aria-current="page"`), collapses to accessible drawer below `lg` (`1024px`).
- **TableOfContents (`src/components/docs/TableOfContents.astro`)**: `220px` sticky right rail listing H2/H3 anchors with active-section highlight; hidden below `xl` (`1280px`).
- **Breadcrumbs (`src/components/ui/Breadcrumbs.astro`)**: Compact trail (`<nav aria-label="Breadcrumb">`) with localized separators on deep docs/feature/developer pages.

## 3. Card (`src/components/ui/Card.astro`)

- **Purpose**: Feature summaries, quick-start entries, persona pathways, community links, and stats tiles.
- **Variants**: `default` (static surface + `--dcm-border`), `interactive` (hover border `--dcm-border-strong` + subtle lift `--dcm-shadow-sm`, full-card link target), `subtle` (`--dcm-bg-subtle` fill).
- **Anatomy**: Optional icon slot, heading, concise 1–3 line body, optional status badge / footer action.
- **Tokens**: `--dcm-radius-lg`, `--dcm-space-5`/`6` padding, hairline `--dcm-border`.

## 4. Dialog (`src/components/ui/Dialog.astro`)

- **Purpose**: Modal dialogs (used for Search modal, mobile navigation sheet, screenshot lightbox, confirmations).
- **Implementation**: Native `<dialog>` or accessible `role="dialog" aria-modal="true"` with `--dcm-backdrop` overlay and `--dcm-shadow-lg`.
- **Behavior**: Focus trapped inside when open, `Esc` closes immediately, backdrop click closes, focus returns to trigger on close, body scroll locked while open.
- **Tokens**: `--dcm-bg-elevated`, `--dcm-radius-xl`, `--dcm-z-modal`.

## 5. Tabs (`src/components/ui/Tabs.astro`)

- **Purpose**: Switching between equivalent alternatives without page bloat (e.g., Install via DSH UI vs DSH CLI vs Global Rescue CLI; Windows PowerShell vs macOS/Linux Bash; Light/Dark screenshot toggle).
- **Behavior**: Full WAI-ARIA tabs pattern (`role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`). Arrow keys move focus/selection; `Home`/`End` jump to ends.
- **Persistence**: Optional `syncKey` attribute so selecting e.g. `CLI` or `macOS` can sync across tabs on the same page.

## 6. Dropdown (`src/components/ui/Dropdown.astro`)

- **Purpose**: Compact disclosure menus (Theme selector: System / Light / Dark; Language selector on narrow viewports).
- **Behavior**: `aria-haspopup="menu"`, `aria-expanded`, closes on `Esc`, outside click, or item selection. Arrow Up/Down navigation supported.
- **Tokens**: `--dcm-bg-elevated`, `--dcm-border`, `--dcm-radius-md`, `--dcm-shadow-md`, `--dcm-z-drawer`.

## 7. Search (`src/components/ui/SearchModal.astro`)

- **Purpose**: Instant bilingual full-text search across titles, headings, and body copy powered by **Pagefind**.
- **Triggers**: Header search button + keyboard shortcut (`⌘K` / `Ctrl+K` / `/` when not in input).
- **Behavior**: Built on `Dialog`; automatically filters results to active locale (`zh-cn` or `en`); supports Arrow Up/Down + `Enter` navigation to exact matching pages/anchors; displays clear localized empty state when no results match; graceful fallback notice during dev mode before Pagefind index is built.

## 8. Code Block (`src/components/ui/CodeBlock.astro`)

- **Purpose**: Syntax-highlighted commands, YAML/JSON snippets, and config examples.
- **Features**: Optional filename/language label header, dual Light/Dark Shiki syntax theme synchronized with `data-theme`, one-click copy button with localized `"Copied"` confirmation (`aria-live="polite"`), horizontal scrolling for long lines (never breaking page width).
- **Tokens**: `--dcm-font-mono`, `--dcm-text-sm`, `--dcm-radius-lg`, `--dcm-border`.

## 9. Alert (`src/components/ui/Alert.astro`)

- **Purpose**: Inline callouts highlighting security warnings, prerequisites, compatibility notices, or tips.
- **Variants**:
  - `info` (`--dcm-info` / `--dcm-info-bg`)
  - `tip` (`--dcm-ok` / `--dcm-ok-bg`)
  - `warning` (`--dcm-warn` / `--dcm-warn-bg`)
  - `danger` (`--dcm-danger` / `--dcm-danger-bg`)
- **Anatomy**: Semantic icon, concise title, short body copy. Never nest Alerts inside Alerts.

## 10. Table (`src/components/ui/Table.astro`)

- **Purpose**: Structured comparisons, CLI references, sync channel matrices, compatibility tables, and section registries.
- **Behavior**: Wrapped in `.table-scroll` (`overflow-x: auto; max-width: 100%`) so wide tables scroll horizontally inside the container on mobile without causing page overflow.
- **Styling**: Hairline row borders (`--dcm-border`), subtle header fill (`--dcm-bg-subtle`), `tabular-nums` for numeric/version columns, sticky header option for long tables.

## 11. Footer (`src/components/layout/SiteFooter.astro`)

- **Purpose**: Consistent global anchor across all pages with concise grouped links:
  - Product (Features, Changelog, Install)
  - Documentation (Quick Start, Guides, FAQ)
  - Developers (Architecture, Contracts, Testing, Release)
  - Community (GitHub Repo, Issues, Discussions, Security)
- **Bottom bar**: Official MIT license attribution, copyright/project link, language switcher link, and verified note that DSH Config Manager is open source (zero tracking claims).

---

## Supporting Micro-Primitives (Secondary, Optional)

Small helper primitives built purely from the tokens above (e.g., `Badge.astro` for status tags like `Implemented`, `Kbd.astro` for `⌘K` keycaps, `ThemeToggle.astro` built on `Dropdown.astro`, `LocaleSwitcher.astro` linking paired routes) must also live in `src/components/ui/` and remain consistent with the 11 core specifications.
