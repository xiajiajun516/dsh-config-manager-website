# Documentation Standards

> Defines the writing, formatting, metadata, media, linking, versioning, and terminology rules for all documentation in `dsh-config-manager-website`.
> **Scope**: All content under `src/content/` and governance/reference docs under `docs/`, `design/`, `architecture/`, `quality/`, and `audit/`.

## 1. Documentation Languages

- Supported public languages: **Simplified Chinese (`zh-CN`)** and **English (`en`)**.
- Governance specifications in `.governance/`, `docs/`, `design/`, `architecture/`, `quality/`, and `templates/` are written in clear technical English (with Chinese domain terms retained verbatim where appropriate) to maximize consistency for international contributors and AI Agents.
- Every public website page MUST exist in both `zh-cn` and `en` per [`TRANSLATION-POLICY.md`](TRANSLATION-POLICY.md).

## 2. Heading Hierarchy

- Public content pages render `<h1>` automatically from frontmatter `title`.
- Markdown/MDX body content MUST start at `<h2>` (`##`) and descend strictly sequentially (`##` → `###` → `####`).
- Skipping heading levels (e.g., `##` directly to `####`) is prohibited.
- Do not use headings purely for visual sizing; use semantic tags and design tokens.

## 3. File & Slug Naming

- All content filenames and URL slugs MUST use lowercase **`kebab-case`** (ASCII letters, digits, hyphens only): e.g., `quick-start.md`, `backup-guide.md`, `offline-cli.md`.
- No spaces, underscores, uppercase letters, or CJK characters in filenames or URL slugs.
- Paired Chinese and English pages MUST share the **exact same relative path and filename** under their locale directory (`src/content/docs/zh-cn/quick-start.md` ↔ `src/content/docs/en/quick-start.md`).

## 4. Mandatory Page Metadata (Frontmatter)

Validated at build time via Astro Content Collections Zod schema (Phase 2+):

```yaml
---
title: "Quick Start"                        # Required: concise H1 / SEO title
description: "Install and run your first backup in 3 minutes." # Required: 1-sentence meta description
lang: "en"                                  # Required: "zh-cn" | "en"
section: "docs"                             # Required: "features" | "docs" | "developers"
order: 20                                   # Required: integer sidebar ordering
status: "implemented"                       # Required: "implemented" | "partial" | "planned" | "experimental" | "deprecated"
lastVerified: "2026-12-29"                  # Required: ISO YYYY-MM-DD verified against main repo
sourceRef: "README.md, src/cli/help.ts"     # Required: upstream file/test/release references
sourceHash: "v0.20.0"                       # Required: paired upstream version or translation sync token
---
```

## 5. Code Examples

- Every fenced code block MUST specify a language identifier (`bash`, `powershell`, `yaml`, `json`, `typescript`, `text`, etc.).
- Commands must be copy-pasteable and verified against actual CLI flags (`src/cli/help.ts`) or package scripts (`package.json`).
- Never include real API keys, tokens, cookies, passwords, or private local user paths in examples. Use explicit placeholders such as `<YOUR_TOKEN>`, `<REPO_URL>`, or `$DSH_HOME`.
- Never fabricate terminal output; if showing sample output, verify it against real implementation or mark it clearly as illustrative.

## 6. Images & Visual Assets

- Prefer real screenshots and SVG diagrams sourced directly from `xiajiajun516/dsh-config-manager/assets/`.
- Provide Light and Dark variants when SVG diagrams contain explicit colors (via `<picture>` / theme-aware CSS classes).
- Every meaningful image MUST include descriptive localized `alt` text; decorative images use `alt=""` and `aria-hidden="true"`.
- Store optimized static assets under `public/images/` or `src/assets/` with lowercase `kebab-case` names.
- Never publish fabricated screenshots. Any illustrative interactive UI mockup MUST carry a visible `Demo / Illustrative` badge per [`design/BRAND-GUIDELINES.md`](../design/BRAND-GUIDELINES.md).

## 7. Link Standards

- **Internal links**: Always route through the base-path-aware helper or site-configured base path (`/dsh-config-manager-website/<locale>/...`) so links never break under GitHub Pages subpath hosting.
- **Governance cross-links**: Use repository-relative markdown paths (e.g., `../design/DESIGN-SYSTEM.md`) verified by `scripts/check-governance.mjs`.
- **External links**: Use `https://` URLs verified to resolve (GitHub repo, npm package, `dsh-data-dirs`, DeepSeek Harness). Avoid fragile shortlinks.
- **Link text**: Descriptive text only — never `"click here"` or bare raw URLs where a label belongs.

## 8. Content Versioning

- Documentation reflects the **latest published release** of `dsh-config-manager` (currently `v0.20.0`, tracked via `sourceHash` and `src/data/github.json`).
- Unreleased main-branch features MUST NOT be documented as shipped features. If referenced for developer context, mark them explicitly as `Planned` or `Experimental`.
- Historical version notes belong in the **Changelog** page, synced from GitHub Releases.

## 9. Standardized Bilingual Technical Glossary

| Canonical Term (EN) | Canonical Term (ZH) | Notes / Usage Rule |
| --- | --- | --- |
| DeepSeek Harness (DSH) | DeepSeek Harness (DSH) | Always uppercase `DSH`; full name on first mention per page. |
| DSH Config Manager | DSH Config Manager | Official product name; package name `dsh-config-manager`, CLI binary `dcm`. |
| Bundle v1 | 标准备份包（Bundle v1） | Checksummed portable ZIP format defined by upstream `bundle-format-v1.md`. |
| Pre-import Snapshot | 导入前安全快照 | Automatic local rollback point taken before applying imports. |
| Dry-Run Preview | 预览（Dry-Run） | Zero-write preview before import, restore, or sync execution. |
| Sync 2.0 | 同步 2.0 | Unified `objects/` namespace used by Git, WebDAV, and S3-compatible channels. |
| Conflict Workbench | 冲突工作台 | Three-way conflict evidence UI (Local wins / Remote wins / Delete both). |
| Conversation Rewind (`↺`) | 对话回退（`↺`） | Per-turn rollback branching a conversation and optionally reverting workspace files. |
| Profile | 档案（Profile） | Independent DSH profile directory under `$DSH_HOME/profiles/<name>`. |
| Space | 空间 | Storage usage & deletion view under `Environment -> Space`. |
| SAFE MODE | SAFE MODE（安全模式） | Recovery state entered when an interrupted/corrupted write requires reconciliation. |
| Offline Rescue CLI | 离线救援 CLI | Standalone `dsh-config-manager` / `dcm` binary with zero `@deepseek-ai/*` runtime deps. |
| Offline Rescue Console | 离线救急台 | Loopback-only web console launched via `dcm web`. |
| `dsh.dataDirs` | `dsh.dataDirs` | External protocol defining plugin data directories (`xiajiajun516/dsh-data-dirs`). |
| Agent Tools (Model Tools) | Agent 工具（模型工具） | Tools registered inside DSH sessions (verified count confirmed in Phase 1 audit). |

## 10. Enforcement & Verification

- **Phase 0**: `scripts/check-governance.mjs` verifies cross-links and governance spec completeness.
- **Phase 2–5**: Astro Content Collections Zod schema validates frontmatter; markdownlint checks heading hierarchy; link checker validates internal and external links; translation checker verifies bilingual pairing.
