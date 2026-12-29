# Brand Guidelines — DSH Config Manager

> Ensures a consistent, credible, and restrained brand presence across every page, diagram, and social preview.

## 1. Official Naming

| Entity | Official Form | Do NOT Write |
| --- | --- | --- |
| Product name | **DSH Config Manager** | `dsh-config-mgr`, `ConfigMgr`, `DeepSeek Manager` |
| npm package | `dsh-config-manager` | `dsh-config`, `@dsh/config-manager` |
| CLI binary | `dsh-config-manager` or `dcm` | `dsh-cm` |
| Host platform | **DeepSeek Harness** (`DSH` after first mention) | `DeepSeek CLI`, `DSH AI` |
| Main repository | `xiajiajun516/dsh-config-manager` | — |

## 2. Official Logo (`icon.svg`)

- Source of truth: `xiajiajun516/dsh-config-manager/icon.svg` (dual overlapping rounded squares with emerald-to-blue `#45E7A4 → #145AF3` back layer, sky-to-indigo `#67C7FE → #324DE2` front layer, and white downward snapshot arrow).
- **Clear space**: Maintain padding of at least `25%` of the icon width around all four sides.
- **Minimum size**: `16×16px` (favicon), `24×24px` (header logo mark), `36×36px`+ (hero/feature displays).
- **Integrity**: Do NOT distort proportions, rotate, recolor individual gradients arbitrarily, add drop shadows directly onto the SVG paths, or place the mark on visually clashing bright gradients.
- When placed beside text, pair the `icon.svg` mark with `DSH Config Manager` in `--dcm-weight-semibold`.

## 3. Voice & Tone

- **Clear & direct**: Explain what the software actually does and how to use it. Prefer concrete verbs over buzzwords.
- **Calm & trustworthy**: Security-first, engineering-focused tone matching a backup/migration tool where user data safety matters.
- **Bilingual equality**: Same credibility and depth in both Chinese and English — neither language feels like an afterthought.
- **Avoid**: Superlatives ("revolutionary", "magic", "unbeatable", "ultimate"), exclamation-mark overload, fake urgency, and decorative taglines that convey no factual meaning.

## 4. Visual Asset & Screenshot Policy

1. **Real assets first**: Reuse verified real screenshots (`screenshot-{overview,backups,sync,profiles}-{en,zh}.png`) and bilingual light/dark SVG diagrams (`migration-flow`, `how-it-works`, `quick-start`, `import-preview`) from `xiajiajun516/dsh-config-manager/assets/`.
2. **No fabricated screenshots**: Never create fake app screenshots pretending to be actual rendered software.
3. **Illustrative UI demos**: When an interactive walkthrough or simplified visual diagram illustrates a real workflow (e.g., interactive command tabs or conceptual sync flow), label it explicitly with a badge (`Demo · Illustrative` / `演示 · 非真实截图`).
4. **Data privacy**: Inspect every screenshot before publishing to ensure zero real API keys, tokens, passwords, or private host paths appear.
5. **Iconography**: Use crisp, uniform `1.5px`–`1.75px` stroke SVG icons (matching `lucide` style) — avoid random emoji soup in primary navigation or headings.

## 5. Social Preview (Open Graph)

- Default OG card (`1200×630`): Clean dark/light slate canvas with `icon.svg`, product name, concise verified one-liner, and subtle brand gradient rule. Zero unverified stats baked into static image files.
