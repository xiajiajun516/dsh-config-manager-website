# Translation & Bilingual Parity Policy

> Ensures Simplified Chinese (`zh-CN`) and English (`en`) remain accurate, synchronized, and mutually complete across the entire website.
> **Scope**: All public pages, navigation labels, UI chrome, SEO metadata, alt text, and search-indexed content.

## 1. Locale Pairing & URL Mapping

- Every localized page MUST have a 1:1 counterpart sharing the exact same relative slug:
  - `/zh-cn/` ↔ `/en/`
  - `/zh-cn/docs/quick-start/` ↔ `/en/docs/quick-start/`
  - `/zh-cn/features/sync/` ↔ `/en/features/sync/`
  - `/zh-cn/developers/architecture-overview/` ↔ `/en/developers/architecture-overview/`
  - `/zh-cn/changelog/` ↔ `/en/changelog/`
  - `/zh-cn/community/` ↔ `/en/community/`
- UI strings live centrally in `src/i18n/ui.ts` as strongly typed TypeScript records keyed identically for `zh-cn` and `en`. Missing a key in either locale MUST fail `tsc`.

## 2. Translation Quality Standards

1. **Technical accuracy over literal translation**: Preserve exact command names, flags, environment variable names, JSON keys, section IDs, and error codes verbatim in both languages.
2. **Glossary compliance**: Follow the canonical bilingual terms in [`DOCUMENTATION-STANDARDS.md`](DOCUMENTATION-STANDARDS.md) §9.
3. **Idiomatic tone**: Chinese reads naturally for native technical readers (concise, active, direct — avoiding stiff "translationese"). English uses crisp, plain technical prose (avoiding marketing hype).
4. **No unreviewed machine-translation overwrites**: Automated tools MUST NOT silently overwrite published technical documentation with raw machine translation. Drafts generated with AI assistance require factual and terminology review before merge.
5. **Release Notes fidelity**: GitHub Release bodies imported into the Changelog MUST preserve the upstream bilingual release text accurately without rewriting technical details (see [`quality/RELEASE-POLICY.md`](../quality/RELEASE-POLICY.md)).

## 3. Missing Translation Detection

Implemented via `scripts/guards/check-bilingual-parity.mjs` (active CI guard):
- Fails CI if any file in `src/content/<col>/zh-cn/` lacks an identical relative path in `src/content/<col>/en/`, or vice versa.
- Fails CI if any key in `src/i18n/ui.ts` is missing or empty in either locale.
- Fails CI if a page lacks required `title`, `description`, `lastVerified`, or `sourceHash` frontmatter fields.

## 4. Stale Translation Detection

Each paired markdown file carries `sourceHash` (referencing the upstream release tag such as `v0.20.0` or a content sync hash) and `lastVerified` (`YYYY-MM-DD`):
- `scripts/guards/check-bilingual-parity.mjs` compares `sourceHash` between each `zh-cn` file and its `en` counterpart.
- Mismatched `sourceHash` values trigger a CI failure or explicit warning gate (error on release branches) so one language never quietly drifts ahead of the other.
- When updating facts in one language, update its counterpart in the **same PR**.

## 5. New Page Requirement

Every PR that introduces a new public page MUST include:
1. Both `zh-cn` and `en` markdown/MDX files (with matching filenames and `sourceHash`).
2. Matching `title`, `description`, and image `alt` text in both languages.
3. Bidirectional `hreflang` verification in the built HTML output.

Exception: None for `main` branch releases. Incomplete single-language drafts must stay on feature branches or out of `src/content/`.

## 6. Language Routing & Preference Rules

1. Root `/` checks saved preference (`localStorage` key `dcm-lang`, safely guarded against privacy restrictions) first.
2. If unset, reads `navigator.languages` / `navigator.language`: values starting with `zh` route to `/zh-cn/`, all others route to `/en/`.
3. Unsupported locales always fall back to `/en/`.
4. Manual language switcher links directly to the equivalent page path in the target locale and saves `dcm-lang`.
5. Independent `<noscript>` links are always provided at `/` for non-JS clients and crawlers.
