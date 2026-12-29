# Standard Page Template

> Copy this template when creating any new paired page in `src/content/docs/{zh-cn,en}/` or `src/content/developers/{zh-cn,en}/`.
> Remember: create **both** `zh-cn` and `en` files in the same PR with matching filenames and `sourceHash` per [`docs/TRANSLATION-POLICY.md`](../docs/TRANSLATION-POLICY.md).

```markdown
---
title: "Concise Page Title (renders as H1)"
description: "One-sentence factual summary used for SEO meta description and search snippets."
lang: "en"                        # "en" | "zh-cn"
section: "docs"                   # "docs" | "developers"
order: 100                        # Integer sidebar position
status: "implemented"             # "implemented" | "partial" | "planned" | "experimental" | "deprecated"
lastVerified: "YYYY-MM-DD"        # Date verified against main repo
sourceRef: "src/path.ts, docs/x.md" # Exact upstream evidence paths
sourceHash: "v0.20.0"             # Upstream release tag or shared sync token
---

Brief 1–3 sentence introduction explaining who needs this page and what outcome it delivers.

## Prerequisites

- Verified requirement 1 (e.g., Node version, DSH version).
- Verified requirement 2.

## Main Steps / Concepts

Use sequential `##`, `###`, `####` headings. Never skip heading levels.

```bash
# Verified, copy-pasteable command with placeholders only
dsh-config-manager --help
```

## Notes & Troubleshooting

- Concise edge cases, known limits, or links to related docs.

## Related Documentation

- [Previous or Next Guide](/dsh-config-manager-website/en/docs/example/)
```

## Authoring Checklist

- [ ] Filename is lowercase `kebab-case.md` and identical in both `zh-cn/` and `en/`.
- [ ] Body begins at `##` (frontmatter `title` renders `<h1>`).
- [ ] All code blocks specify a language identifier and contain zero secrets.
- [ ] All links use base-path-aware URLs and resolve cleanly.
- [ ] Technical terms match [`docs/DOCUMENTATION-STANDARDS.md`](../docs/DOCUMENTATION-STANDARDS.md) §9.
