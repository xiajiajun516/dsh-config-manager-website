# Design System — DSH Config Manager Website

> **Locked Single Source of Truth for Website Visual Design Tokens (`ADR-014`).**
> **Rule**: All CSS, layouts, and components MUST consume `--dcm-*` tokens defined here (mirrored 1:1 in `src/styles/tokens.css`). Raw hex/rgb color values and off-scale sizing literals outside `src/styles/tokens.css` are forbidden.
> Modifying any token requires documenting the **reason**, **WCAG contrast check**, and **impact scope** per [`.governance/CHANGE-POLICY.md`](../.governance/CHANGE-POLICY.md) (and an ADR for breaking palette/scale changes).

## 1. Visual Direction

- **Product-performs engineering aesthetic (`ADR-014`)**: Flat tonal surfaces, crisp contrast, zero decorative gradients on content cards, zero resting shadows on cards, uniform `16px` standard radius, and purposeful interactive demos built directly into the hero and workflow sections.
- Primary brand accents harmonize with the official `icon.svg` dual-layer palette (`#145AF3` blue and `#45E7A4` / `#2FD597` mint), paired with a deep dark stage canvas (`#070D1A`) for focal demonstrations.
- **Zero real screenshots**: All product UI showcases are HTML-drawn illustrative fragments explicitly labeled as illustrative (`示意界面 · 非真实截图` / `Illustrative UI · not a screenshot`).

## 2. Color Tokens (Light & Dark Themes)

### 2.1 Light Theme (`:root`, `[data-theme="light"]`)

```yaml
colors_light:
  --dcm-bg: "#f4f6fb"                 # Primary page canvas
  --dcm-bg-subtle: "#eaeef6"          # Soft alternate surface / tiles
  --dcm-bg-elevated: "#ffffff"        # Elevated panels, cards, controls
  --dcm-bg-muted: "#e1e7f2"           # Softer chips, hover tint
  --dcm-text: "#0a1020"               # Primary ink
  --dcm-text-secondary: "#39455c"     # Body secondary ink
  --dcm-text-muted: "#5d6a81"         # Metadata / hints
  --dcm-text-faint: "#7d889c"         # Subtle captions
  --dcm-border: "#dbe1ec"             # Dividers & hairline borders
  --dcm-border-strong: "#c3ccdb"      # Input/control borders
  --dcm-accent: "#145af3"             # Primary brand action blue
  --dcm-accent-hover: "#0e46c4"       # Primary hover
  --dcm-accent-subtle: "#e6edff"      # Soft accent fill
  --dcm-accent-ink: "#1246c2"         # High-contrast accent text on light bg
  --dcm-accent-fg: "#ffffff"          # Text on solid accent button
  --dcm-brand-emerald: "#2fd597"      # Secondary brand mint
  --dcm-mint-bright: "#45e7a4"        # Bright mint indicator
  --dcm-ok: "#056b44"                 # Implemented / success text
  --dcm-ok-bg: "#e2f9ef"              # Success surface
  --dcm-info: "#1246c2"               # Info alert / badge
  --dcm-info-bg: "#e6edff"            # Info surface
  --dcm-warn: "#8a4d06"               # Warning / caution text
  --dcm-warn-bg: "#fcf2dd"            # Warning surface
  --dcm-danger: "#b3261a"             # Error / dangerous action
  --dcm-danger-bg: "#fdecea"          # Danger surface
  --dcm-stage: "#070d1a"              # Dark stage canvas
  --dcm-stage-2: "#101b31"            # Dark stage secondary panel
  --dcm-stage-3: "#1c2c49"            # Dark stage raised surface
  --dcm-stage-ink: "#f3f7ff"          # Dark stage primary text
  --dcm-stage-muted: "#a6b5d0"        # Dark stage muted text
  --dcm-focus-ring: "#145af3"         # Keyboard focus outline
  --dcm-backdrop: "rgba(10, 16, 32, 0.45)" # Modal overlay
```

### 2.2 Dark Theme (`[data-theme="dark"]` & `@media (prefers-color-scheme: dark)` when `system`)

```yaml
colors_dark:
  --dcm-bg: "#050911"                 # Primary dark canvas
  --dcm-bg-subtle: "#0f1a2d"          # Soft alternate surface / tiles
  --dcm-bg-elevated: "#0b1322"        # Elevated panels, cards, controls
  --dcm-bg-muted: "#14213a"           # Softer chips, hover tint
  --dcm-text: "#f1f5fc"               # Primary ink
  --dcm-text-secondary: "#bcc8dd"     # Body secondary ink
  --dcm-text-muted: "#8d9cb7"         # Metadata / hints
  --dcm-text-faint: "#6f7e99"         # Subtle captions
  --dcm-border: "#1a2740"             # Dividers & hairline borders
  --dcm-border-strong: "#2b3c5b"      # Input/control borders
  --dcm-accent: "#7ba4ff"             # Primary brand action blue (dark)
  --dcm-accent-hover: "#a3bdff"       # Primary hover
  --dcm-accent-subtle: "#12234a"      # Soft accent fill
  --dcm-accent-ink: "#9fb9ff"         # High-contrast accent text on dark bg
  --dcm-accent-fg: "#04102a"          # Text on bright accent button
  --dcm-brand-emerald: "#45e7a4"      # Secondary brand mint
  --dcm-mint-bright: "#45e7a4"        # Bright mint indicator
  --dcm-ok: "#63f0b8"                 # Implemented / success text
  --dcm-ok-bg: "#0b2a22"              # Success surface
  --dcm-info: "#9fb9ff"               # Info alert / badge
  --dcm-info-bg: "#12234a"            # Info surface
  --dcm-warn: "#f2c26b"               # Warning / caution text
  --dcm-warn-bg: "#2b2112"            # Warning surface
  --dcm-danger: "#ff9a90"             # Error / dangerous action
  --dcm-danger-bg: "#33161a"          # Danger surface
  --dcm-stage: "#070d1a"              # Dark stage canvas
  --dcm-stage-2: "#101b31"            # Dark stage secondary panel
  --dcm-stage-3: "#1c2c49"            # Dark stage raised surface
  --dcm-stage-ink: "#f3f7ff"          # Dark stage primary text
  --dcm-stage-muted: "#a6b5d0"        # Dark stage muted text
  --dcm-focus-ring: "#7ba4ff"         # Keyboard focus outline
  --dcm-backdrop: "rgba(2, 6, 23, 0.72)" # Modal overlay
```

## 3. Theme Switching Specification

- **Modes**: `system` (default), `light`, `dark`.
- **Storage**: `localStorage` key `dcm-theme` (values: `"system" | "light" | "dark"`), wrapped in `try/catch` for privacy-restricted browsers.
- **Attribute**: Inline blocking `<script>` in `<head>` resolves effective theme before first paint and sets `<html data-theme="light|dark" data-theme-pref="system|light|dark">` — **zero FOUC**.
- **OS Listener**: When `data-theme-pref="system"`, listen to `window.matchMedia('(prefers-color-scheme: dark)')` and update `data-theme` live.

## 4. Typography Tokens

```yaml
typography:
  --dcm-font-display: '"Space Grotesk", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif'
  --dcm-font-sans: '"Inter", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif'
  --dcm-font-mono: 'ui-monospace, "Cascadia Mono", "Cascadia Code", SFMono-Regular, Menlo, Consolas, "PingFang SC", "Microsoft YaHei", monospace'
  scale:
    --dcm-text-xs: "0.78rem"      # Badges, kbd hints, table meta
    --dcm-text-sm: "0.875rem"     # UI controls, sidebar, code, captions
    --dcm-text-base: "1.0625rem"  # 17px — Body copy & prose
    --dcm-text-lg: "1.25rem"      # 20px — Lead paragraphs, stat labels
    --dcm-text-xl: "1.4rem"       # Card headings / H3
    --dcm-text-2xl: "2rem"        # 32px — Stat values / subheadings
    --dcm-text-3xl: "clamp(1.875rem, 3.9vw, 3.5rem)" # Section headings (up to 56px)
    --dcm-text-4xl: "clamp(1.875rem, 3.9vw, 3.5rem)" # Page H1
    --dcm-text-display: "clamp(40px, 7.4vw, 112px)"  # Hero display headline
  line_height:
    --dcm-leading-tight: "1.06"   # Display & Hero
    --dcm-leading-snug: "1.25"    # Headings & UI
    --dcm-leading-normal: "1.65"  # Prose (tuned for both CJK and Latin)
  weight:
    --dcm-weight-normal: "400"
    --dcm-weight-medium: "500"
    --dcm-weight-semibold: "600"
    --dcm-weight-bold: "700"
```

- Self-hosted fonts (`Space Grotesk`, `Inter`) live in `public/fonts/` as `.woff2` (`font-display: swap`), loaded with Astro `BASE_URL` prefix.
- Enable `font-variant-numeric: tabular-nums` on stats tiles, tables, dates, and version numbers.
- System CJK fallbacks (`PingFang SC`, `Microsoft YaHei`) avoid shipping multi-megabyte CJK webfonts.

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
  --dcm-gutter: "clamp(20px, 4vw, 40px)"
  --dcm-prose-max: "72ch"
  --dcm-sidebar-w: "260px"
  --dcm-toc-w: "220px"
  --dcm-header-h: "66px"
  --dcm-section-pad: "clamp(48px, 5.2vw, 76px)"
```

## 6. Border Radius, Borders & Elevation (Shadows)

```yaml
radius:
  --dcm-radius-sm: "9px"      # Inline code, kbd, small controls
  --dcm-radius-md: "14px"     # Buttons, inputs, dropdown items
  --dcm-radius-lg: "16px"     # Standard cards, alerts, code blocks, panels (mockup --rad)
  --dcm-radius-xl: "28px"     # Dialogs, featured showcase frames
  --dcm-radius-pill: "999px"  # Pills, status dots, theme/locale toggle

borders:
  --dcm-border-width: "1px"   # Hairline dividers only (flat tonal cards preferred)

shadows_light:
  --dcm-shadow-sm: "0 1px 2px rgba(10, 16, 32, 0.05), 0 14px 34px -20px rgba(10, 16, 32, 0.28)"
  --dcm-shadow-md: "0 2px 4px rgba(10, 16, 32, 0.05), 0 34px 70px -30px rgba(10, 16, 32, 0.38)"
  --dcm-shadow-lg: "0 40px 90px -36px rgba(10, 16, 32, 0.45), 0 2px 6px rgba(10, 16, 32, 0.06)"

shadows_dark:
  --dcm-shadow-sm: "0 1px 0 rgba(255, 255, 255, 0.04) inset, 0 22px 50px -28px rgba(0, 0, 0, 0.9)"
  --dcm-shadow-md: "0 40px 90px -36px rgba(0, 0, 0, 0.9), 0 0 0 1px rgba(255, 255, 255, 0.04) inset"
  --dcm-shadow-lg: "0 48px 110px -40px rgba(0, 0, 0, 0.95), 0 0 0 1px rgba(255, 255, 255, 0.06) inset"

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
  --dcm-dur-fast: "160ms"     # Hover, focus, active state changes
  --dcm-dur-base: "260ms"     # Dropdowns, tabs, panels
  --dcm-dur-slow: "600ms"     # Hero entrance, stage transitions, accordions
  --dcm-ease-standard: "cubic-bezier(0.22, 0.75, 0.2, 1)"
  --dcm-ease-enter: "cubic-bezier(0.2, 1.35, 0.4, 1)"
```

- Cross-page `@view-transition` enabled with graceful fade/lift.
- Respect `@media (prefers-reduced-motion: reduce)`: collapse transition/animation durations to `0.01ms` and render all content at its static visible end state.
- Header hides on scroll down and returns on scroll up or keyboard focus inside the header.

## 9. Token Modification & Enforcement

- **Automated check**: `scripts/check-governance.mjs` verifies this document retains all required token sections and Light/Dark specs.
- **Automated check**: `scripts/guards/check-design-tokens.mjs` scans `src/` stylesheets and fails CI on raw `#hex` / `rgb()` / `rgba()` color literals outside `src/styles/tokens.css`.
- **Change record**: Every token update must note why it changed, verified contrast ratio (for color edits), and affected components.
