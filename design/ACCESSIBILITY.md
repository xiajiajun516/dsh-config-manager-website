# Accessibility Standards (WCAG 2.1 AA)

> Accessibility is a baseline engineering requirement, not an optional polish step.
> **Target Standard**: **WCAG 2.1 Level AA**.

## 1. Semantic Structure & Landmarks

- Every page sets accurate `<html lang="zh-CN">` or `<html lang="en">` matching the rendered route.
- Include a visually hidden **Skip to main content** link as the first focusable element in `<body>`.
- Use proper HTML5 landmarks: `<header>`, `<nav aria-label="...">`, `<main id="main-content">`, `<aside>`, `<footer>`.
- Maintain strict heading order (`<h1>` once per page → `<h2>` → `<h3>` → `<h4>`, no skipped levels).
- Render `<button>` for actions and `<a href>` for navigation — never clickable `<div>` or `<span>` elements.

## 2. Color Contrast

- Normal body/UI text (`< 18px` regular or `< 14px` bold): **≥ 4.5:1** contrast ratio against its effective background in both Light and Dark themes.
- Large text (`≥ 18px` regular / `≥ 14px` bold) and meaningful UI boundaries/icons: **≥ 3.0:1**.
- Color MUST NEVER be the sole indicator of status or meaning — pair semantic colors with text labels and/or distinct icons (e.g., `Alert`, status badges).

## 3. Keyboard Navigation & Focus

- Every interactive control is reachable via `Tab` / `Shift+Tab` in a logical visual reading order.
- Visible `:focus-visible` ring (`2px solid var(--dcm-focus-ring); outline-offset: 2px`) on all interactive controls; never set `outline: none` without an accessible replacement.
- `Dialog` / `SearchModal` / mobile drawer: trap focus while open, close on `Esc`, restore focus to trigger element upon close.
- `Tabs` & `Dropdown`: support arrow key navigation, `Enter`/`Space` activation, `Home`/`End` jumps, and `Esc` dismissal.

## 4. Labels, Images & Live Regions

- Icon-only buttons (Search trigger, Theme toggle, Copy button, Close dialog, Mobile menu) MUST carry localized `aria-label`.
- Meaningful images and diagrams require concise, localized `alt` text; decorative graphics use `alt=""` and `aria-hidden="true"`.
- Copy-to-clipboard confirmations and search result counts announce updates via `aria-live="polite"`.
- Form inputs (Search input) have an explicit `<label>` (visually hidden if icon-led) and `autocomplete="off"` where appropriate.

## 5. Motion & Zoom Tolerance

- Honor `prefers-reduced-motion: reduce` globally (defined in [`DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) §8).
- Text and layouts remain usable without clipping or overlap at **200% browser zoom**.

## 6. Verification

- Phase 5–6 CI runs automated `axe-core` accessibility audits via Playwright on core pages (Home, Features, Docs, Developers, Changelog, Community) in both Light and Dark themes and fails CI on **critical** or **serious** violations.
- Manual keyboard-only walkthrough checks Search modal, Tabs, Theme/Locale controls, and mobile drawer.
