# Design System — DSH Config Manager Website

> **Locked Single Source of Truth for Website Visual Design Tokens.**
> **Rule**: All CSS, layouts, and components MUST consume `--dcm-*` tokens defined here (mirrored 1:1 in `src/styles/tokens.css`). Raw hex/rgb color values and off-scale sizing literals outside `src/styles/tokens.css` are forbidden.
> Modifying any token requires documenting the **reason**, **WCAG contrast check**, and **impact scope** per [`.governance/CHANGE-POLICY.md`](../.governance/CHANGE-POLICY.md) (and an ADR for breaking palette/scale changes).

## 1. Visual Direction

- Clean, crisp, engineering-grade clarity inspired by Linear, Vercel, Raycast, GitBook, and Stripe — tailored as an independent identity for **DSH Config Manager**.
- Primary brand accents harmonize with the official `icon.svg` dual-layer gradient (`#145AF3` / `#324DE2` blue and `#45E7A4` / `#67C7FE` emerald/sky), tuned for high readability and **WCAG 2.1 AA (≥ 4.5:1)** contrast in both Light and Dark themes.
- **Zero visual clutter**: hairline borders, disciplined spacing, generous whitespace around reading columns, subtle elevation only for overlays.

## 2. Color Tokens (Light & Dark Themes)

### 2.1 Light Theme (`:root`, `[data-theme="light"]`)

```yaml
colors_light:
  --dcm-bg: "#FFFFFF"                 # Primary page background
  --dcm-bg-subtle: "#F8FAFC"          # Sidebar / section alternate band
  --dcm-bg-elevated: "#FFFFFF"        # Cards, dropdowns, modals
  --dcm-bg-muted: "#F1F5F9"           # Code inline bg, chips, hover tint
  --dcm-text: "#0F172A"               # Primary ink (contrast vs #FFFFFF: 17.8:1)
  --dcm-text-secondary: "#475569"     # Body secondary (contrast vs #FFFFFF: 7.5:1)
  --dcm-text-muted: "#64748B"         # Metadata / hints (contrast vs #FFFFFF: 4.7:1)
  --dcm-border: "#E2E8F0"             # Hairline dividers & card borders
  --dcm-border-strong: "#CBD5E1"      # Input/button hover borders
  --dcm-accent: "#1D4ED8"             # Primary action / link blue (contrast: 6.7:1)
  --dcm-accent-hover: "#1E40AF"       # Primary hover
  --dcm-accent-subtle: "#EFF6FF"      # Soft accent fill
  --dcm-accent-fg: "#FFFFFF"          # Text on solid accent button
  --dcm-brand-emerald: "#059669"      # Secondary brand accent (from icon.svg)
  --dcm-brand-gradient: "linear-gradient(135deg, #45E7A4 0%, #145AF3 100%)" # Decorative accents only
  --dcm-ok: "#15803D"                 # Implemented / success text
  --dcm-ok-bg: "#F0FDF4"              # Success surface
  --dcm-info: "#0369A1"               # Info alert / badge
  --dcm-info-bg: "#F0F9FF"            # Info surface
  --dcm-warn: "#B45309"               # Warning / caution text
  --dcm-warn-bg: "#FFFBEB"            # Warning surface
  --dcm-danger: "#B91C1C"             # Error / dangerous action
  --dcm-danger-bg: "#FEF2F2"          # Danger surface
  --dcm-focus-ring: "#2563EB"         # Keyboard focus outline
  --dcm-backdrop: "rgba(15, 23, 42, 0.45)" # Modal overlay
```

### 2.2 Dark Theme (`[data-theme="dark"]` & `@media (prefers-color-scheme: dark)` when `system`)

```yaml
colors_dark:
  --dcm-bg: "#0B0F19"                 # Primary dark canvas
  --dcm-bg-subtle: "#111827"          # Sidebar / alternate section band
  --dcm-bg-elevated: "#161F31"        # Cards, dropdowns, modals
  --dcm-bg-muted: "#1E293B"           # Inline code bg, chips, hover tint
  --dcm-text: "#F8FAFC"               # Primary ink (contrast vs #0B0F19: 18.4:1)
  --dcm-text-secondary: "#CBD5E1"     # Body secondary (contrast vs #0B0F19: 12.1:1)
  --dcm-text-muted: "#94A3B8"         # Metadata / hints (contrast vs #0B0F19: 6.5:1)
  --dcm-border: "#1F2937"             # Hairline dividers & card borders
  --dcm-border-strong: "#334155"      # Input/button hover borders
  --dcm-accent: "#60A5FA"             # Primary action / link blue (contrast: 7.4:1)
  --dcm-accent-hover: "#93C5FD"       # Primary hover
  --dcm-accent-subtle: "rgba(59, 130, 246, 0.14)" # Soft accent fill
  --dcm-accent-fg: "#0B0F19"          # Text on bright accent button
  --dcm-brand-emerald: "#34D399"      # Secondary brand accent
  --dcm-brand-gradient: "linear-gradient(135deg, #45E7A4 0%, #67C7FE 48%, #324DE2 100%)"
  --dcm-ok: "#4ADE80"                 # Implemented / success text
  --dcm-ok-bg: "rgba(34, 197, 94, 0.12)"
  --dcm-info: "#38BDF8"               # Info alert / badge
  --dcm-info-bg: "rgba(56, 189, 248, 0.12)"
  --dcm-warn: "#FBBF24"               # Warning / caution text
  --dcm-warn-bg: "rgba(251, 191, 36, 0.12)"
  --dcm-danger: "#F87171"             # Error / dangerous action
  --dcm-danger-bg: "rgba(248, 113, 113, 0.12)"
  --dcm-focus-ring: "#60A5FA"         # Keyboard focus outline
  --dcm-backdrop: "rgba(2, 6, 23, 0.72)"
```

## 3. Theme Switching Specification

- **Modes**: `system` (default), `light`, `dark`.
- **Storage**: `localStorage` key `dcm-theme` (values: `"system" | "light" | "dark"`), wrapped in `try/catch` for privacy-restricted browsers.
- **Attribute**: Inline blocking `<script>` in `<head>` resolves effective theme before first paint and sets `<html data-theme="light|dark" data-theme-pref="system|light|dark">` — **zero FOUC**.
- **OS Listener**: When `data-theme-pref="system"`, listen to `window.matchMedia('(prefers-color-scheme: dark)')` and update `data-theme` live.

## 4. Typography Tokens

```yaml
typography:
  --dcm-font-sans: 'Inter, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  --dcm-font-mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace'
  scale:
    --dcm-text-xs: "0.75rem"      # 12px — Badges, kbd hints, table meta
    --dcm-text-sm: "0.875rem"     # 14px — UI controls, sidebar, code, captions
    --dcm-text-base: "1rem"       # 16px — Body copy & prose
    --dcm-text-lg: "1.125rem"     # 18px — Lead paragraphs, card headings
    --dcm-text-xl: "1.25rem"      # 20px — H3 / modal titles
    --dcm-text-2xl: "1.5rem"      # 24px — H2
    --dcm-text-3xl: "2rem"        # 32px — Section headings
    --dcm-text-4xl: "2.75rem"     # 44px — Page H1
    --dcm-text-display: "clamp(2.25rem, 4.5vw, 3.5rem)" # Hero headline
  line_height:
    --dcm-leading-tight: "1.15"   # Display & H1
    --dcm-leading-snug: "1.3"     # H2–H4 & UI
    --dcm-leading-normal: "1.65"  # Prose (tuned for both CJK and Latin)
  weight:
    --dcm-weight-normal: "400"
    --dcm-weight-medium: "500"
    --dcm-weight-semibold: "600"
    --dcm-weight-bold: "700"
```

- Enable `font-variant-numeric: tabular-nums` on stats cards, tables, dates, and version numbers.
- Never load bloated external font suites that block rendering; use system-first fallbacks for instant CJK & Latin legibility.

## 5. Spacing & Layout Tokens

```yaml
spacing: # Strict 4px base grid
  --dcm-space-1: "4px"
  --dcm-space-2: "8px"
  --dcm-space-3: "12px"
  --dcm-space-4: "16px"
  --dcm-space-5: "20px"
  --dcm-space-6: "24px"
  --dcm-space-8: "32px"
  --dcm-space-10: "40px"
  --dcm-space-12: "48px"
  --dcm-space-16: "64px"
  --dcm-space-20: "80px"
  --dcm-space-24: "96px"

layout:
  --dcm-container-max: "1200px"
  --dcm-prose-max: "72ch"
  --dcm-sidebar-w: "260px"
  --dcm-toc-w: "220px"
  --dcm-header-h: "64px"
  --dcm-section-pad: "clamp(48px, 6vw, 88px)"
```

## 6. Border Radius, Borders & Elevation (Shadows)

```yaml
radius:
  --dcm-radius-sm: "6px"      # Inline code, kbd, small badges
  --dcm-radius-md: "8px"      # Buttons, inputs, dropdown items
  --dcm-radius-lg: "12px"     # Cards, alerts, code blocks
  --dcm-radius-xl: "16px"     # Dialogs, screenshot frames, hero callouts
  --dcm-radius-pill: "9999px" # Pills, status dots, theme/locale toggle

borders:
  --dcm-border-width: "1px"   # Crisp hairline standard

shadows_light:
  --dcm-shadow-sm: "0 1px 2px rgba(15, 23, 42, 0.05)"
  --dcm-shadow-md: "0 4px 12px rgba(15, 23, 42, 0.08)"
  --dcm-shadow-lg: "0 16px 40px rgba(15, 23, 42, 0.14)"

shadows_dark:
  --dcm-shadow-sm: "0 1px 2px rgba(0, 0, 0, 0.35)"
  --dcm-shadow-md: "0 6px 16px rgba(0, 0, 0, 0.45)"
  --dcm-shadow-lg: "0 20px 48px rgba(0, 0, 0, 0.65)"

z_index:
  --dcm-z-base: "0"
  --dcm-z-sticky: "20"
  --dcm-z-header: "40"
  --dcm-z-drawer: "60"
  --dcm-z-modal: "80"
  --dcm-z-toast: "100"
```

## 7. Responsive Breakpoints

```yaml
breakpoints:
  sm: "640px"   # Large mobile / phablet
  md: "768px"   # Tablet portrait (header collapses below this)
  lg: "1024px"  # Laptop / small desktop (docs sidebar shows permanently)
  xl: "1280px"  # Desktop (docs right-hand TOC shows permanently)
```

Detailed collapse rules live in [`RESPONSIVE-RULES.md`](RESPONSIVE-RULES.md).

## 8. Motion & Animation Tokens

```yaml
motion:
  --dcm-dur-fast: "120ms"     # Hover, focus, active state changes
  --dcm-dur-base: "180ms"     # Dropdowns, tabs, tooltips
  --dcm-dur-slow: "260ms"     # Modals, mobile drawers
  --dcm-ease-standard: "cubic-bezier(0.2, 0, 0, 1)"
  --dcm-ease-enter: "cubic-bezier(0.16, 1, 0.3, 1)"
```

- Respect `@media (prefers-reduced-motion: reduce)`: collapse transition/animation durations to `0.01ms` and disable non-essential transform/scroll animations.
- Avoid gratuitous parallax, floating blobs, or distracting continuous background motion.

## 9. Token Modification & Enforcement

- **Automated check (Phase 0)**: `scripts/check-governance.mjs` verifies this document retains all required token sections and Light/Dark specs.
- **Automated check (Phase 4–5)**: CSS token guard scans `src/` stylesheets and fails CI on raw `#hex` / `rgb()` / `rgba()` color literals outside `src/styles/tokens.css`.
- **Change record**: Every token update must note why it changed, verified contrast ratio (for color edits), and affected components.
