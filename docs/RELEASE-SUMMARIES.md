# Release Summary Localization & Maintenance

> **Introduced**: Phase 5.2 (`ADR-010`), amended by `ADR-017` (`2026-12-31`) · **Owner**: website repository
> **Data files**: `src/data/release-summaries.json` (localized digests) and `src/data/releases.json` (unmodified upstream snapshot)

## 1. Separation of concerns

| Layer | File | Owner / source | Rules |
| --- | --- | --- | --- |
| Raw upstream Release data | `src/data/releases.json` | `scripts/sync-github-data.mjs` from `GET /repos/xiajiajun516/dsh-config-manager/releases?per_page=30` (ADR-005) | Full sanitized Release bodies, tags, dates, GitHub links. Never hand-edited for summaries or translation. |
| Site-localized digests | `src/data/release-summaries.json` | Website maintainers / agents | Curated `zh-cn` and `en` `summary` + `highlights` per Release tag. Used for the Changelog index; uncurated new releases automatically fall back to hardened `summarizeRelease()` per `ADR-017`. |
| Compact changelog page | `src/pages/[lang]/changelog/index.astro` | Generated from `releases.json` + `release-summaries.json` | Shows the latest release highlights plus the 11 most recent releases, linking out to GitHub Releases for full history (`ADR-015`). |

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

- Entries are ordered newest-first; historical entries that roll off the 30-release window may remain retained, and newly synced tags not yet curated automatically fall back to `summarizeRelease()` (`ADR-017`).
- Both `zh-cn` and `en` are required; each has one `summary` (10–240 characters) and 1–4 `highlights` (10–220 characters each), with equal highlight counts across locales.
- English entries must contain natural technical English and **no Chinese characters or CJK punctuation**; Chinese entries are native Simplified Chinese. Both describe the same changes; wording may follow each language's conventions, facts must agree.
- `reviewedAt` / `reviewNote` record the last manual review; update them whenever entries change.

## 3. Provenance and review requirements

1. Every summary/highlight must be traceable to the upstream Release body (in `releases.json`) or its linked official metadata; do not invent capabilities, metrics, versions or dates.
2. Preserve technical terms, command names, flags, filenames, issue/PR numbers and protocol names exactly (for example `dsh.dataDirs`, `Sync 2.0`, `WAL`, `MCP`, `Config Manager`).
3. Do not publish unreviewed machine translation. Automated checks cannot judge translation quality; a manual review against the upstream body is mandatory and is recorded in `reviewedAt` and in the phase audit.
4. Chinese and English pages must share the same releases, versions, publication dates and external links; only the digest wording is localized.

## 4. Maintenance workflow when a new Release appears (`ADR-017`)

1. The scheduled or manual `sync-releases.yml` workflow fetches `src/data/releases.json` and `src/data/github.json`.
2. **Unattended sync proceeds immediately**: if the new tag is not yet in `src/data/release-summaries.json`, `getReleaseDigest()` falls back to the hardened locale-aware `summarizeRelease()` extractor (picking bilingual continuation lines per locale and stripping/falling back any residual CJK from English output).
3. Optional editorial polish: read the full upstream body, prepend a curated `zh-cn` + `en` entry in `src/data/release-summaries.json`, update `reviewedAt`/`reviewNote`, run `npm run check:all`, and commit.

## 5. Automated checks (implemented)

- **Unit (`tests/unit/github.test.ts`)**: validates every curated entry present in `release-summaries.json` (both locales present; summary/highlight length bounds; 1–4 highlights; equal highlight counts; **English summary/highlights contain no CJK ideographs or CJK/fullwidth punctuation**; Chinese digests contain Chinese); verifies every synced release produces a non-empty Chinese summary and a CJK-free English summary via curated digest or `summarizeRelease()` fallback; verifies multi-line bilingual bullets and Chinese-only bodies under fallback.
- **E2E (`tests/e2e/site.spec.ts`)**: reads the rendered English Changelog index and asserts summaries contain no CJK characters; verifies English and Chinese tag sequences match and expandable highlights work.
- **CI**: `npm test` (unit) and `npx playwright test` (E2E) run in `ci.yml` and the `deploy-pages.yml` verification job; `npm test` runs in the sync workflow. Curated digest corruption blocks CI/deploy; uncurated new tags deploy cleanly via fallback (`ADR-017`).

## 6. Known limits

- Character/structure checks prove coverage and the absence of obvious untranslated residue, not translation quality. Semantic accuracy depends on the recorded manual review.
- If an upstream Release body is edited without changing its tag, the automatic sync updates `releases.json` but cannot detect that an existing digest may be stale; reviewers should re-check digests in that case (the snapshot diff is visible in the sync workflow).
- The digest file currently covers the 30 releases synced on `2026-12-29`; new releases require the workflow above.
