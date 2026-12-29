# Component Inventory & Formal Contracts

> **Phase 3 Deliverable** · Companion to [`UI-COMPONENTS.md`](UI-COMPONENTS.md).
> **Reuse Law**: Before writing any component, verify whether one of these **11 core components** or **7 supporting micro-primitives** covers your need. Unregistered files in `src/components/ui/` are rejected by `scripts/guards/check-component-reuse.mjs`.

## 1. Reuse & Extension Decision Tree

```text
Need a UI element?
  ├── Exact match in Registry below? ──► Reuse it directly.
  ├── Close match missing a small variant/size? ──► Add an optional typed prop to existing component.
  ├── Page-specific composition of existing primitives? ──► Put in src/components/sections/ (tokens only).
  └── Genuinely new cross-page primitive? ──► Register in UI-COMPONENTS.md + COMPONENT-CONTRACTS.md first.
```

## 2. The 11 Core Component Contracts

### 2.1 `Button` (`src/components/ui/Button.astro`)
- **Props**: `{ variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'sm' | 'md' | 'lg'; href?: string; external?: boolean; type?: 'button' | 'submit'; disabled?: boolean; ariaLabel?: string; class?: string; }`
- **DOM**: Renders `<a>` if `href` provided (`target="_blank" rel="noopener noreferrer"` when `external`), else `<button type={type}>`.
- **Tokens**: `--dcm-accent`, `--dcm-accent-fg`, `--dcm-bg-elevated`, `--dcm-border`, `--dcm-danger`, `--dcm-radius-md`, `--dcm-dur-fast`.
- **A11y / JS**: Zero JS. Mobile primary tap height ≥ `44px`. Icon-only usage requires `ariaLabel`.

### 2.2 `Navigation` (`src/components/layout/SiteHeader.astro`, `src/components/docs/DocsSidebar.astro`, `src/components/docs/TableOfContents.astro`, `src/components/ui/Breadcrumbs.astro`)
- **`SiteHeader` Props**: `{ lang: 'zh-cn' | 'en'; currentPath: string; }`
  - Landmarks: `<header>`, `<nav aria-label="Primary">`, active link carries `aria-current="page"`.
  - Mobile drawer toggles via `Dialog` / accessible slide-over script (`Esc` closes, focus returns).
- **`DocsSidebar` Props**: `{ lang: 'zh-cn' | 'en'; groups: SidebarGroup[]; currentSlug: string; }`
  - `<aside>` + `<nav aria-label="...">`, collapses to slide-over drawer `< 1024px`.
- **`TableOfContents` Props**: `{ lang: 'zh-cn' | 'en'; headings: { depth: number; slug: string; text: string }[]; }`
  - Renders `depth === 2 || depth === 3` only; hidden `< 1280px`; minimal `IntersectionObserver` highlights active heading.
- **`Breadcrumbs` Props**: `{ lang: 'zh-cn' | 'en'; items: { label: string; href?: string }[]; }`
  - `<nav aria-label={t('a11y.breadcrumb')}>`, last item has `aria-current="page"`.

### 2.3 `Card` (`src/components/ui/Card.astro`)
- **Props**: `{ variant?: 'default' | 'interactive' | 'subtle'; href?: string; padding?: 'sm' | 'md' | 'lg'; class?: string; }`
- **DOM**: Full-card `<a>` when `href` supplied, otherwise `<article>`/`<div>`.
- **Tokens**: `--dcm-bg-elevated` / `--dcm-bg-subtle`, `--dcm-border`, `--dcm-border-strong`, `--dcm-radius-lg`, `--dcm-shadow-sm`.
- **JS**: Zero JS.

### 2.4 `Dialog` (`src/components/ui/Dialog.astro`)
- **Props**: `{ id: string; title: string; size?: 'sm' | 'md' | 'lg' | 'full'; closeLabel: string; }`
- **Slots**: Default body slot; optional `header` / `footer` slots.
- **DOM & ARIA**: Native `<dialog aria-labelledby="...">` with `--dcm-backdrop` `::backdrop`.
- **Keyboard & JS**: Vanilla TS helper wires open triggers, `Esc` dismiss, backdrop click dismiss, body scroll lock, and return-focus to trigger.

### 2.5 `Tabs` (`src/components/ui/Tabs.astro`)
- **Props**: `{ id: string; items: { id: string; label: string }[]; defaultTab?: string; syncKey?: string; }`
- **Slots**: Named slot per tab item ID (`slot="<item.id>"`).
- **ARIA & Keyboard**: `role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`; ArrowLeft/Right, `Home`/`End` navigate & activate; optional `syncKey` keeps identical tabs synced on same page.

### 2.6 `Dropdown` (`src/components/ui/Dropdown.astro`)
- **Props**: `{ id: string; label: string; align?: 'left' | 'right'; }`
- **Slots**: `trigger`, default (`role="menu"` items).
- **ARIA & Keyboard**: `aria-haspopup="menu"`, `aria-expanded`; ArrowUp/Down move focus, `Esc`/outside click dismisses.

### 2.7 `SearchModal` (`src/components/ui/SearchModal.astro`)
- **Props**: `{ lang: 'zh-cn' | 'en'; }`
- **Implementation**: Composes `Dialog`. Lazily imports `/dsh-config-manager-website/pagefind/pagefind.js` on first open. Filters strictly by `{ filters: { lang } }`.
- **Keyboard**: `⌘K` / `Ctrl+K` global open, ArrowUp/Down move active result, `Enter` navigates, `Esc` closes.
- **Degraded State**: Shows localized `search.devNotice` when Pagefind bundle is absent (e.g., `astro dev`) and `search.empty` on zero matches.

### 2.8 `CodeBlock` (`src/components/ui/CodeBlock.astro`)
- **Props**: `{ code: string; lang?: string; title?: string; copyable?: boolean; }`
- **DOM**: Header bar (optional filename/lang label + copy `<button>`), `<pre>` styled via Shiki dual-theme CSS variables (`--shiki-light` / `--shiki-dark`).
- **A11y**: Copy button writes clipboard, updates icon/text to `code.copied` for 1.8s, and announces via `aria-live="polite"`. Horizontal scroll contained inside wrapper.

### 2.9 `Alert` (`src/components/ui/Alert.astro`)
- **Props**: `{ variant: 'info' | 'tip' | 'warning' | 'danger'; title?: string; }`
- **DOM**: `role="note"` (or `role="alert"` for critical danger notices), semantic icon + title + body slot.
- **Tokens**: `--dcm-{info,ok,warn,danger}` and `--dcm-{info,ok,warn,danger}-bg`. Never nested.

### 2.10 `Table` (`src/components/ui/Table.astro`)
- **Props**: `{ stickyHeader?: boolean; dense?: boolean; caption?: string; }`
- **DOM**: `<div class="table-scroll"><table>...</table></div>`.
- **Tokens**: `--dcm-border`, `--dcm-bg-subtle`, `tabular-nums` helper on numeric columns.

### 2.11 `SiteFooter` (`src/components/layout/SiteFooter.astro`)
- **Props**: `{ lang: 'zh-cn' | 'en'; currentPath: string; }`
- **Content**: 4 link columns (`Product`, `Docs`, `Developers`, `Community` — **GitHub-only, zero Discord**), MIT license attribution, zero-tracking note, and `LocaleSwitcher`.

## 3. Supporting Micro-Primitives (`src/components/ui/`)

| Component File | Props Summary | Purpose |
| --- | --- | --- |
| `Badge.astro` | `{ variant?: 'neutral' \| 'ok' \| 'info' \| 'warn' \| 'danger'; size?: 'sm' \| 'md' }` | Status tags (`Implemented`, `Partial`, `Latest`, `Pre-release`, `Demo · Illustrative`) |
| `Kbd.astro` | Default slot (`⌘K`, `Esc`) | Monospace keyboard shortcut hint keycap |
| `ThemeToggle.astro` | `{ lang: 'zh-cn' \| 'en' }` | Composes `Dropdown` for `System / Light / Dark` (`dcm-theme`) |
| `LocaleSwitcher.astro` | `{ lang: 'zh-cn' \| 'en'; currentPath: string }` | Preserves exact paired path & saves `dcm-lang` |
| `AssetPicture.astro` | `{ baseName: string; alt: string; lang?: 'zh-cn' \| 'en'; kind: 'screenshot' \| 'diagram'; lightbox?: boolean }` | Renders theme-aware `<picture>` (light/dark SVG or EN/ZH PNG) with optional `Dialog` zoom |
| `StatsBar.astro` | `{ lang: 'zh-cn' \| 'en'; data: GitHubSnapshot }` | Displays Stars, Forks, Latest Version, MIT — gracefully hides `null` fields (**zero npm downloads**) |
| `ReleaseCard.astro` | `{ lang: 'zh-cn' \| 'en'; release: ReleaseEntry; isLatest?: boolean; mode?: 'summary' \| 'full'; detailHref?: string; asPage?: boolean }` | Changelog card: `summary` mode (index) shows localized summary + key updates + detail/GitHub links; `full` mode (detail page, `asPage` renders H1) renders the complete sanitized body; `View on GitHub ↗` always present |

## 4. Exact Allowlist for Automated Component Reuse Guard

`scripts/guards/check-component-reuse.mjs` recognizes the following registered filenames under `src/components/ui/`:
- `Button.astro`, `Breadcrumbs.astro`, `Card.astro`, `Dialog.astro`, `Tabs.astro`, `Dropdown.astro`, `SearchModal.astro`, `CodeBlock.astro`, `Alert.astro`, `Table.astro`, `Badge.astro`, `Kbd.astro`, `ThemeToggle.astro`, `LocaleSwitcher.astro`, `AssetPicture.astro`, `StatsBar.astro`, `ReleaseCard.astro`.
*(Layout components `SiteHeader.astro`, `SiteFooter.astro` live under `src/components/layout/`; docs rails `DocsSidebar.astro`, `TableOfContents.astro` live under `src/components/docs/`.)*
