# Component Inventory & Formal Contracts

> **Phase 3 Deliverable** · Companion to [`UI-COMPONENTS.md`](UI-COMPONENTS.md).
> **Reuse Law**: Before writing any component, verify whether one of these **10 active core components** or supporting micro-primitives covers your need. Unregistered files in `src/components/ui/` are rejected by `scripts/guards/check-component-reuse.mjs`.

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
  - Landmarks: `<header>`, `<nav aria-label="Primary">`, 5 single-entry links (Features, Docs, Developers, Changelog, Community), active link carries `aria-current="page"`.
  - Right actions: locale toggle, theme toggle, mobile menu drawer trigger (no search button or install CTA in header per `ADR-014`/`ADR-015`).
  - Hides on scroll down and returns on scroll up or keyboard focus inside the header.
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

### 2.7 `SearchModal` (`src/components/ui/SearchModal.astro`) — *Retired (`ADR-015`)*
- Static Pagefind search and `SearchModal.astro` are retired per `ADR-015` (scheduled for source removal in Phase 2). Do not reintroduce without a new `Accepted` ADR.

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
- **Props**: `{ lang: 'zh-cn' | 'en'; currentPath?: string; }`
- **Content**: Minimalist brand-close footer (`ADR-014`) with brand icon, localized slogan, large decorative wordmark, MIT license attribution, and explicit illustrative-UI note (no repeated link columns).

## 3. Supporting Micro-Primitives (`src/components/ui/`)

| Component File | Props Summary | Purpose |
| --- | --- | --- |
| `Badge.astro` | `{ variant?: 'neutral' \| 'ok' \| 'info' \| 'warn' \| 'danger'; size?: 'sm' \| 'md' }` | Status tags (`Implemented`, `Partial`, `Latest`, `Pre-release`, `Demo · Illustrative`) |
| `Kbd.astro` | Default slot (`⌘K`, `Esc`) | Monospace keyboard shortcut hint keycap |
| `ThemeToggle.astro` | `{ lang: 'zh-cn' \| 'en' }` | Composes `Dropdown` for `System / Light / Dark` (`dcm-theme`) |
| `LocaleSwitcher.astro` | `{ lang: 'zh-cn' \| 'en'; currentPath: string }` | Preserves exact paired path & saves `dcm-lang` |
| `AssetPicture.astro` | `{ baseName: string; alt: string; lang?: 'zh-cn' \| 'en'; kind: 'screenshot' \| 'diagram'; lightbox?: boolean }` | Renders theme-aware `<picture>` (light/dark SVG or EN/ZH PNG) with optional `Dialog` zoom |
| `StatsBar.astro` | `{ lang: 'zh-cn' \| 'en'; data: GitHubSnapshot }` | Displays Stars, Forks, Latest Version, MIT — gracefully hides `null` fields (**zero npm downloads**) |
| `ReleaseCard.astro` | `{ lang: 'zh-cn' \| 'en'; release: ReleaseEntry; isLatest?: boolean; mode?: 'summary' \| 'full'; detailHref?: string; asPage?: boolean }` | Changelog entry display (`ADR-015` compact index uses `summary` mode + GitHub Release links) |
| `Icon.astro` | `{ name: string; class?: string }` | Renders an icon from the self-hosted `public/icons.svg` sprite (prefixed with Astro `BASE_URL`) |
| `MockupUi.astro` | `{ variant: string; lang: 'zh-cn' \| 'en'; label?: string }` | Renders HTML-drawn illustrative product UI fragments (`data-ui`, clearly labeled illustrative — no real screenshots) |

## 4. Exact Allowlist for Automated Component Reuse Guard

`scripts/guards/check-component-reuse.mjs` recognizes the following active registered filenames under `src/components/ui/`:
- `Badge.astro`, `Breadcrumbs.astro`, `Icon.astro`, `MockupUi.astro`.
*(Layout components `SiteHeader.astro`, `SiteFooter.astro` live under `src/components/layout/`; docs rails `DocsSidebar.astro`, `TableOfContents.astro` live under `src/components/docs/`. Legacy components removed per `ADR-014`/`ADR-015`.)*
