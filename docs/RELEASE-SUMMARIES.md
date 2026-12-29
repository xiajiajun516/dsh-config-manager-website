# Release Summary Localization & Maintenance

> **Introduced**: Phase 5.2 (ADR-010) · **Owner**: website repository
> **Data files**: `src/data/release-summaries.json` (localized digests) and `src/data/releases.json` (unmodified upstream snapshot)

## 1. Separation of concerns

| Layer | File | Owner / source | Rules |
| --- | --- | --- | --- |
| Raw upstream Release data | `src/data/releases.json` | `scripts/sync-github-data.mjs` from `GET /repos/xiajiajun516/dsh-config-manager/releases?per_page=30` (ADR-005) | Full sanitized Release bodies, tags, dates, GitHub links. Never hand-edited for summaries or translation. |
| Site-localized digests | `src/data/release-summaries.json` | Website maintainers / agents | Curated `zh-cn` and `en` `summary` + `highlights` per Release tag. Used only for the Changelog **index** and localized meta descriptions; the full upstream body is never replaced. |
| Full Release page | `src/pages/[lang]/changelog/[tag].astro` | Generated from `releases.json` | Renders the complete upstream body through the existing sanitizer; digests are not used for the detail body. |

The raw GitHub Release body is never modified by the website. The localized digests are editorial content owned by this repository and are derived from the upstream body without changing technical meaning.

## 2. Schema (`src/data/release-summaries.json`)

```json
{
  "schemaVersion": 1,
  "source": "Curated site-localized summaries derived from src/data/releases.json. Upstream bodies are never modified by this file.",
  "maintenance": "When a release is added or changed in releases.json, update both locales here and run npm run check:all.",
  "reviewedAt": "2026-12-29",
  "reviewNote": "Automated checks cover coverage, English CJK detection, highlight count parity and rendered structure; semantic accuracy was manually reviewed on 2026-12-29.",
  "releases": [
    {
      "tag": "v0.20.0",
      "zh-cn": { "summary": "...", "highlights": ["...", "..."] },
      "en": { "summary": "...", "highlights": ["...", "..."] }
    }
  ]
}
```

- Entries are ordered newest-first and must match the tag list/order in `releases.json` exactly.
- Both `zh-cn` and `en` are required; each has one `summary` (10–240 characters) and 1–4 `highlights` (10–220 characters each), with equal highlight counts across locales.
- English entries must contain natural technical English and **no Chinese characters or CJK punctuation**; Chinese entries are native Simplified Chinese. Both describe the same changes; wording may follow each language's conventions, facts must agree.
- `reviewedAt` / `reviewNote` record the last manual review; update them whenever entries change.

## 3. Provenance and review requirements

1. Every summary/highlight must be traceable to the upstream Release body (in `releases.json`) or its linked official metadata; do not invent capabilities, metrics, versions or dates.
2. Preserve technical terms, command names, flags, filenames, issue/PR numbers and protocol names exactly (for example `dsh.dataDirs`, `Sync 2.0`, `WAL`, `MCP`, `Config Manager`).
3. Do not publish unreviewed machine translation. Automated checks cannot judge translation quality; a manual review against the upstream body is mandatory and is recorded in `reviewedAt` and in the phase audit.
4. Chinese and English pages must share the same releases, versions, publication dates and external links; only the digest wording is localized.

## 4. Maintenance workflow when a new Release appears

1. Run `npm run sync:github` (or let the scheduled workflow fetch) so `src/data/releases.json` includes the new tag; the raw body stays untouched.
2. The verification tests (`tests/unit/github.test.ts`) fail until `src/data/release-summaries.json` contains the new tag in **both** locales (and no stale/extra tags). This intentionally blocks auto-publishing an untranslated Release: the sync workflow's `npm test` step fails before its commit step can push snapshots.
3. Read the full upstream body; write a concise `en` summary/highlights; write the matching `zh-cn` digest; keep the same version, date and links.
4. Review checklist: no leftover Chinese in English fields; no raw Markdown markers; no invented facts; terminology consistent; highlight counts equal; both locales updated.
5. Update `reviewedAt`/`reviewNote`, run `npm run check:all`, then commit the snapshot and digest changes together.

## 5. Automated checks (implemented)

- **Unit (`tests/unit/github.test.ts`)**: exact tag list/order parity with `releases.json` (30 releases); both locales present; summary/highlight length bounds; 1–4 highlights; equal highlight counts; **English summary/highlights contain no CJK ideographs or CJK/fullwidth punctuation**; Chinese digests contain Chinese; `getReleaseDigest()` returns the curated entry rather than the automatic fallback. `summarizeRelease()` remains unit-tested as the dev-time fallback for releases without a curated entry.
- **E2E (`tests/e2e/site.spec.ts`)**: reads the rendered English Changelog index and asserts none of the 30 `.dcm-release__digest` blocks contain Chinese; compares the rendered tag list, `datetime` values and GitHub Release hrefs between the English and Chinese indexes for order parity; asserts Chinese digests contain Chinese; checks the detail page title and localized meta description (English description has no Chinese).
- **CI**: `npm test` (unit) and `npx playwright test` (E2E) run in `ci.yml`, the `deploy-pages.yml` verification job and (unit tests) in the sync workflow. A missing or stale digest blocks CI/deploy; no automated rule bypass is configured.

## 6. Known limits

- Character/structure checks prove coverage and the absence of obvious untranslated residue, not translation quality. Semantic accuracy depends on the recorded manual review.
- If an upstream Release body is edited without changing its tag, the automatic sync updates `releases.json` but cannot detect that an existing digest may be stale; reviewers should re-check digests in that case (the snapshot diff is visible in the sync workflow).
- The digest file currently covers the 30 releases synced on `2026-12-29`; new releases require the workflow above.
