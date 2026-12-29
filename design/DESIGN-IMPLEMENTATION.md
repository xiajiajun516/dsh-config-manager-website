# Design System Concrete Implementation Spec

> **Phase 3 Deliverable** · Bridges [`DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) to Phase 4 CSS implementation.
> **Enforcement**: `scripts/guards/check-design-tokens.mjs` prohibits raw `#hex`, `rgb()`, `rgba()`, `hsl()`, `hsla()` color literals anywhere outside `src/styles/tokens.css`.

## 1. CSS Layer & Import Architecture

Imported strictly once inside `src/layouts/BaseLayout.astro` in deterministic cascade order:

```css
/* 1. src/styles/tokens.css   — SOLE file permitted to declare raw hex/rgb values */
/* 2. src/styles/reset.css    — Minimal modern reset + box-sizing + reduced-motion */
/* 3. src/styles/base.css     — Landmarks, typography, links, focus-visible, utilities */
/* 4. src/styles/prose.css    — Markdown/MDX article rhythm, Shiki theme bindings, tables */
/* 5. Component <style> blocks — Scoped Astro styles consuming ONLY var(--dcm-*) */
```

## 2. Canonical `src/styles/tokens.css` Contract

```css
:root,
[data-theme="light"] {
  color-scheme: light;
  --dcm-bg: #FFFFFF;
  --dcm-bg-subtle: #F8FAFC;
  --dcm-bg-elevated: #FFFFFF;
  --dcm-bg-muted: #F1F5F9;
  --dcm-text: #0F172A;
  --dcm-text-secondary: #475569;
  --dcm-text-muted: #64748B;
  --dcm-border: #E2E8F0;
  --dcm-border-strong: #CBD5E1;
  --dcm-accent: #1D4ED8;
  --dcm-accent-hover: #1E40AF;
  --dcm-accent-subtle: #EFF6FF;
  --dcm-accent-fg: #FFFFFF;
  --dcm-brand-emerald: #059669;
  --dcm-brand-gradient: linear-gradient(135deg, #45E7A4 0%, #145AF3 100%);
  --dcm-ok: #15803D;
  --dcm-ok-bg: #F0FDF4;
  --dcm-info: #0369A1;
  --dcm-info-bg: #F0F9FF;
  --dcm-warn: #B45309;
  --dcm-warn-bg: #FFFBEB;
  --dcm-danger: #B91C1C;
  --dcm-danger-bg: #FEF2F2;
  --dcm-focus-ring: #2563EB;
  --dcm-backdrop: rgba(15, 23, 42, 0.45);
  --dcm-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
  --dcm-shadow-md: 0 4px 12px rgba(15, 23, 42, 0.08);
  --dcm-shadow-lg: 0 16px 40px rgba(15, 23, 42, 0.14);

  /* Typography */
  --dcm-font-sans: Inter, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --dcm-font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
  --dcm-text-xs: 0.75rem;
  --dcm-text-sm: 0.875rem;
  --dcm-text-base: 1rem;
  --dcm-text-lg: 1.125rem;
  --dcm-text-xl: 1.25rem;
  --dcm-text-2xl: 1.5rem;
  --dcm-text-3xl: 2rem;
  --dcm-text-4xl: 2.75rem;
  --dcm-text-display: clamp(2.25rem, 4.5vw, 3.5rem);
  --dcm-leading-tight: 1.15;
  --dcm-leading-snug: 1.3;
  --dcm-leading-normal: 1.65;
  --dcm-weight-normal: 400;
  --dcm-weight-medium: 500;
  --dcm-weight-semibold: 600;
  --dcm-weight-bold: 700;

  /* Spacing (4px base grid) */
  --dcm-space-1: 4px;
  --dcm-space-2: 8px;
  --dcm-space-3: 12px;
  --dcm-space-4: 16px;
  --dcm-space-5: 20px;
  --dcm-space-6: 24px;
  --dcm-space-8: 32px;
  --dcm-space-10: 40px;
  --dcm-space-12: 48px;
  --dcm-space-16: 64px;
  --dcm-space-20: 80px;
  --dcm-space-24: 96px;

  /* Layout */
  --dcm-container-max: 1200px;
  --dcm-prose-max: 72ch;
  --dcm-sidebar-w: 260px;
  --dcm-toc-w: 220px;
  --dcm-header-h: 64px;
  --dcm-section-pad: clamp(48px, 6vw, 88px);

  /* Radii & Borders */
  --dcm-radius-sm: 6px;
  --dcm-radius-md: 8px;
  --dcm-radius-lg: 12px;
  --dcm-radius-xl: 16px;
  --dcm-radius-pill: 9999px;
  --dcm-border-width: 1px;

  /* Elevation Layers */
  --dcm-z-base: 0;
  --dcm-z-sticky: 20;
  --dcm-z-header: 40;
  --dcm-z-drawer: 60;
  --dcm-z-modal: 80;
  --dcm-z-toast: 100;

  /* Motion */
  --dcm-dur-fast: 120ms;
  --dcm-dur-base: 180ms;
  --dcm-dur-slow: 260ms;
  --dcm-ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --dcm-ease-enter: cubic-bezier(0.16, 1, 0.3, 1);
}

[data-theme="dark"] {
  color-scheme: dark;
  --dcm-bg: #0B0F19;
  --dcm-bg-subtle: #111827;
  --dcm-bg-elevated: #161F31;
  --dcm-bg-muted: #1E293B;
  --dcm-text: #F8FAFC;
  --dcm-text-secondary: #CBD5E1;
  --dcm-text-muted: #94A3B8;
  --dcm-border: #1F2937;
  --dcm-border-strong: #334155;
  --dcm-accent: #60A5FA;
  --dcm-accent-hover: #93C5FD;
  --dcm-accent-subtle: rgba(59, 130, 246, 0.14);
  --dcm-accent-fg: #0B0F19;
  --dcm-brand-emerald: #34D399;
  --dcm-brand-gradient: linear-gradient(135deg, #45E7A4 0%, #67C7FE 48%, #324DE2 100%);
  --dcm-ok: #4ADE80;
  --dcm-ok-bg: rgba(34, 197, 94, 0.12);
  --dcm-info: #38BDF8;
  --dcm-info-bg: rgba(56, 189, 248, 0.12);
  --dcm-warn: #FBBF24;
  --dcm-warn-bg: rgba(251, 191, 36, 0.12);
  --dcm-danger: #F87171;
  --dcm-danger-bg: rgba(248, 113, 113, 0.12);
  --dcm-focus-ring: #60A5FA;
  --dcm-backdrop: rgba(2, 6, 23, 0.72);
  --dcm-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.35);
  --dcm-shadow-md: 0 6px 16px rgba(0, 0, 0, 0.45);
  --dcm-shadow-lg: 0 20px 48px rgba(0, 0, 0, 0.65);
}
```

## 3. WCAG 2.1 AA Contrast Targets (Verified Pairings)

Every foreground/background pair used for normal body or UI text targets **≥ 4.5:1** (`AA`):

| Pairing | Light Theme | Computed (Light) | Dark Theme | Computed (Dark) |
| --- | --- | ---: | --- | ---: |
| Primary text on canvas (`--dcm-text` / `--dcm-bg`) | `#0F172A` on `#FFFFFF` | **17.85:1** (AAA) | `#F8FAFC` on `#0B0F19` | **18.30:1** (AAA) |
| Secondary text on canvas (`--dcm-text-secondary` / `--dcm-bg`) | `#475569` on `#FFFFFF` | **7.58:1** (AAA) | `#CBD5E1` on `#0B0F19` | **12.90:1** (AAA) |
| Muted text on canvas (`--dcm-text-muted` / `--dcm-bg`) | `#64748B` on `#FFFFFF` | **4.76:1** (AA) | `#94A3B8` on `#0B0F19` | **7.47:1** (AAA) |
| Accent link on canvas (`--dcm-accent` / `--dcm-bg`) | `#1D4ED8` on `#FFFFFF` | **6.70:1** (AA+) | `#60A5FA` on `#0B0F19` | **7.53:1** (AAA) |
| Primary button label (`--dcm-accent-fg` / `--dcm-accent`) | `#FFFFFF` on `#1D4ED8` | **6.70:1** (AA+) | `#0B0F19` on `#60A5FA` | **7.53:1** (AAA) |
| Semantic status (`ok` / `info` / `warn` / `danger`) on light tint | `#15803D` / `#0369A1` / `#B45309` / `#B91C1C` | **4.79 / 5.57 / 4.84 / 5.91:1** (AA) | Verified via `axe-core` in Phase 5 | AA target |

*(Exact computed ratios will be re-verified automatically by `axe-core` in Phase 5 Playwright CI across every built page in both Light and Dark themes.)*

## 4. Zero-FOUC Theme Initialization Contract

Placed inline in `<head>` of `BaseLayout.astro` before stylesheet paint:

```js
(function () {
  var pref = 'system';
  try {
    var stored = localStorage.getItem('dcm-theme');
    if (stored === 'light' || stored === 'dark' || stored === 'system') pref = stored;
  } catch (_) {}
  var effective = pref === 'system'
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : pref;
  document.documentElement.dataset.theme = effective;
  document.documentElement.dataset.themePref = pref;
})();
```

- Theme dropdown updates `localStorage.setItem('dcm-theme', next)` inside `try/catch`, sets both `data-theme-pref` and `data-theme`, and relies on a `matchMedia('(prefers-color-scheme: dark)')` `change` listener whenever `data-theme-pref === 'system'`.

## 5. Shiki Dual-Theme Syntax Highlighting Integration

In `astro.config.mjs`: configure Shiki with `themes: { light: 'github-light', dark: 'github-dark' }` and `defaultColor: false`.
In `src/styles/prose.css`:
```css
.astro-code,
.astro-code span {
  color: var(--shiki-light);
  background-color: var(--shiki-light-bg);
}

[data-theme="dark"] .astro-code,
[data-theme="dark"] .astro-code span {
  color: var(--shiki-dark);
  background-color: var(--shiki-dark-bg);
}
```
*(Zero runtime JS needed to switch syntax highlighting between Light and Dark!)*

## 6. Global Focus, Reduced Motion & Touch Target Rules

```css
:focus-visible {
  outline: 2px solid var(--dcm-focus-ring);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

.tabular-nums { font-variant-numeric: tabular-nums; }
.table-scroll { overflow-x: auto; max-width: 100%; }
```

## 7. Prose Rhythm (`src/styles/prose.css`)

- Body copy: `var(--dcm-text-base)` (`16px`), line-height `1.65`, `max-width: var(--dcm-prose-max)` (`72ch`).
- `h2`: `margin-top: var(--dcm-space-10)`, `padding-bottom: var(--dcm-space-2)`, `border-bottom: 1px solid var(--dcm-border)`.
- `h3`: `margin-top: var(--dcm-space-8)`.
- `h4`: `margin-top: var(--dcm-space-6)`.
- Inline `code`: `background: var(--dcm-bg-muted)`, `padding: 2px 6px`, `border-radius: var(--dcm-radius-sm)`, `font-size: 0.9em`.
- Responsive tables: always wrapped inside `.table-scroll` so mobile (`375px`) has zero horizontal page overflow.
