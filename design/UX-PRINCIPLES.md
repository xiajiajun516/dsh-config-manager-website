# UX Principles — DSH Config Manager Website

> Guides layout, interaction, onboarding, and information-density decisions so the website serves all four target audiences effortlessly.

## 1. Answer Core Questions Fast

Within 5 seconds of landing on the homepage, any visitor must know:
1. What DSH Config Manager is.
2. What problem it solves (safe backup, migration, sync, and recovery for DSH).
3. Why it is trustworthy (zero-secret defaults, dry-run preview, pre-import snapshot, automatic rollback, open source MIT).
4. How to install it (one copyable command + DSH UI steps).
5. Where to read docs, explore source code, or ask for help.

## 2. Four-Audience Clear Routing

- **Ordinary Users**: Prominent Quick Start & Install CTAs above the fold; plain-language guides free of internal architecture jargon.
- **Advanced Users**: Scannable Feature cards leading straight into Sync 2.0, Migration, Conflict Workbench, Rewind, and Offline Rescue CLI.
- **Developers**: Dedicated Developer Portal link in top navigation leading to Architecture, Contracts, Agent Tools, and Contributing.
- **Contributors & Community**: Direct links to verified GitHub Issues, Discussions, and Security Advisories — zero dead links or empty placeholders.

## 3. Restrained Copy & Layout-First Clarity

- Eliminate redundant slogans, fluff subtitles, and decorative badges.
- If removing a helper sentence makes the UI confusing, improve the visual hierarchy, grouping, or labeling instead of patching with extra text.
- Prefer scannable tables, concise bullet lists, and real diagrams over dense walls of text.

## 4. Predictable, Non-Disruptive Controls

- **Copy to clipboard**: Every install/CLI snippet provides one-click copy with instant visual + screen-reader confirmation.
- **Theme switching**: Defaults silently to OS preference; manual toggle offers `System / Light / Dark` without jarring flash or page reload.
- **Language switching**: Preserves the exact current page route (`/zh-cn/docs/sync-guide/` ↔ `/en/docs/sync-guide/`), never dumping the user back to the homepage.
- **Search (`⌘K` / `Ctrl+K`)**: Opens instantaneously over any page, focuses the input automatically, filters to the active language, and supports full keyboard navigation.

## 5. Graceful Empty, Loading & Degraded States

- Search with zero matches suggests alternative keywords and shows quick links to popular docs.
- If upstream GitHub API data fails to sync, display the last known valid snapshot timestamp or hide unavailable numbers cleanly — **never** show `NaN`, `undefined`, blank broken badges, or fake fallback values.

## 6. Verification

- Verified via Playwright end-to-end user-flow tests (Phase 5–6): install tab copy, theme toggle persistence, route-preserving language switch, search navigation, and 404 recovery.
