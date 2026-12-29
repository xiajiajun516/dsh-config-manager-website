# Visual Asset Provenance

All assets under `public/images/` and `public/favicon.svg` were copied **read-only** from `xiajiajun516/dsh-config-manager` (baseline tag `v0.20.0`) on `2026-12-29`.

## Privacy Verification

All 8 PNG screenshots (`overview`, `backups`, `sync`, `profiles` in both EN and ZH) were visually inspected prior to copying and confirmed to contain:
- Zero API keys, tokens, cookies, or passwords.
- Zero private local filesystem paths or email addresses.
- Clean empty/baseline plugin UI states suitable for public documentation.

## Asset Mapping

| Website Path | Upstream Source (`xiajiajun516/dsh-config-manager`) |
| --- | --- |
| `public/favicon.svg`, `public/images/brand-icon.svg` | `icon.svg` |
| `public/images/screenshots/overview-{en,zh}.png` | `assets/screenshot-overview-{en,zh}.png` |
| `public/images/screenshots/backups-{en,zh}.png` | `assets/screenshot-backups-{en,zh}.png` |
| `public/images/screenshots/sync-{en,zh}.png` | `assets/screenshot-sync-{en,zh}.png` |
| `public/images/screenshots/profiles-{en,zh}.png` | `assets/screenshot-profiles-{en,zh}.png` |
| `public/images/diagrams/{migration-flow,how-it-works,quick-start,import-preview}-{en,zh}-{light,dark}.svg` | `assets/*` (exact filenames) |
| `public/images/community/{star-history,contributors}-{light,dark}.svg` | `assets/*` (exact filenames) |
| `public/images/og-cover.png` | Generated locally via `scripts/generate-og-image.mjs` (1200×630 PNG from `icon.svg` geometry + brand tokens; zero hardcoded stats/versions) |
