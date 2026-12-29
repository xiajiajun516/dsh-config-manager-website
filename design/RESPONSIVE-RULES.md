# Responsive Layout Rules

> Every major page must function cleanly across **Desktop**, **Laptop**, **Tablet**, and **Mobile** viewports with **zero horizontal page overflow**.

## 1. Canonical Breakpoint Matrix

| Tier | Viewport Range | Header Layout | Docs / Developer Layout | Grids & Cards | Tested Width |
| --- | --- | --- | --- | --- | --- |
| **Desktop** | `≥ 1280px` (`xl`) | Full inline nav + search bar label + controls | 3-column: Sidebar (`260px`) + Prose (`max 72ch`) + TOC (`220px`) | 3–4 columns | `1440×900` |
| **Laptop** | `1024px – 1279px` (`lg`) | Full inline nav + compact search button + controls | 2-column: Sidebar (`240px`) + Prose (TOC collapses above content or hides) | 2–3 columns | `1024×768` |
| **Tablet** | `768px – 1023px` (`md`) | Compact nav or drawer trigger + icon utilities | 1-column Prose + collapsible top Sidebar drawer button | 2 columns | `768×1024` |
| **Mobile** | `< 768px` | Brand mark + Search icon + Menu drawer trigger | 1-column full width + slide-over Sidebar drawer | 1 column stacked | `375×812` |

## 2. Hard Responsive Invariants

1. **No horizontal page scroll**: `document.documentElement.scrollWidth <= window.innerWidth` at every tested viewport (`375`, `768`, `1024`, `1440`).
2. **Contained overflow for wide content**: Wide `<table>` elements and `<pre>` code blocks scroll horizontally inside their own rounded wrapper (`overflow-x: auto; max-width: 100%`), never pushing page width wider.
3. **Fluid media**: All screenshots and SVGs use `max-width: 100%; height: auto;` inside clean aspect-preserving frames.
4. **Mobile touch targets**: Interactive buttons, nav links, drawer toggles, and copy buttons on touch viewports MUST have a minimum clickable area of **`44×44px`** (via explicit padding or min-height).
5. **Hero & Typography scaling**: Display headline scales fluidly via `clamp(2.25rem, 4.5vw, 3.5rem)` (`--dcm-text-display`); body text never drops below `14px` for UI or `16px` for prose (preventing mobile auto-zoom on form inputs by using `≥ 16px` on search input).
6. **Footer stacking**: 4-column desktop footer collapses cleanly to 2×2 on Tablet and 1-column accordion/stack on Mobile.
7. **Screenshot readability**: Real plugin UI screenshots scale cleanly with optional click-to-enlarge `Dialog` lightbox on mobile/tablet so fine UI details remain inspectable.

## 3. Verification

- Automated Playwright checks (Phase 5–6) assert zero horizontal overflow, visible interactive navigation, and clean screenshots at `375×812`, `768×1024`, `1024×768`, and `1440×900` in both Light and Dark themes.
