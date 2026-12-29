# DSH 接管审计报告 — dsh-config-manager-website

> **审计日期**：2026-12-29（Europe/Berlin）
> **审计性质**：只读接管审计（从 Antigravity 迁移至 DSH）
> **审计对象**：`D:\Projects\personal\dsh-config-manager-website`
> **环境**：Windows · Node `v24.13.0` · npm `11.19.0` · PowerShell
> **结论标签**：本文结论逐项标注【已验证】【历史报告】【推测】【尚未验证】。

> **写入边界声明**：本次审计未修改任何受版本控制的文件，未改动 `package.json`/依赖，未 Commit、未 Push、未 Merge、未 Rebase、未 Reset、未删除分支、未清理工作区、未执行自动漏洞修复、未创建 GitHub 仓库、未修改 Pages 设置、未部署网站、未写入主仓库。唯一新增文件是本报告 `audit/dsh-handover-audit.md`（未暂存、未提交）。验证过程产生的 `.astro/` 缓存被 `.gitignore` 忽略；临时构建与 spike 分支验证均在仓库外临时目录完成并已清理；`git status` 在除本报告外保持干净。

---

## 0. 执行摘要

- **Git 基线**【已验证】：当前分支 `main`，HEAD `aeed7ffe37eff1e137ac765e437a0c43151c4947`，工作区干净（无暂存/未暂存/未跟踪文件），无 stash、无 tag、**无 remote**。与交接基线一致。
- **构建与验收基线**【已验证】：`check-governance` 7/7、8 个治理守卫 8/8、对抗性压力测试 36/36、单元测试 25/25（6 个 suite）、类型检查 46 文件 `0 errors / 0 warnings / 0 hints`、构建 66 页、Pagefind 索引 2 语言 64 页 7,103 词、dist 冒烟（66/66 页、64/64 本地化站点地图 URL、3,335 个本地引用、21/21 HTTP 200）全部通过。
- **阶段状态**【已验证】：Phase 4A–4D 的交付物在 `main` 上均存在且可用；Astro `7.5.4` 已正确整合；32 对双语路由（64 个本地化页面 + `/` + `/404.html` = 66）全部在线；Changelog、SEO/OG、数据同步失败保护、3 个 GitHub Actions workflow 均已落地。**注**：Phase 4A–4C 的“当时时点指标”为【历史报告】，本次只验证当前状态包含且超过这些交付物。
- **安全现状**【已验证】：`main` 上 `npm audit` 为 **0 Critical / 2 High / 3 Moderate / 0 Low（合计 5）**，全部来自同一条构建期传递链 `astro@7.5.4 → svgo@4.1.0 → css-select@6.0.0 / css-what@7.0.0 / domutils@3.2.2`；网站运行时无后端，当前构建也未启用 `experimental.svgOptimizer`，即 svgo 在当前站点构建/部署路径中不被调用。
- **SVGO 分支结论**【已验证 + 推测】：`spike/svgo-overrides-test`（`3dfb461`，未合并）在仓库外临时副本中独立复现：`npm ci` 成功、`npm audit` 0、单元测试 18/18、类型检查 44 文件 0/0/0、构建 64 页、冒烟 64 页/3,277 引用/17 路由全过、`svgo.optimize()` 22/22 个真实 SVG 与嵌套选择器样例通过。**测试通过 ≠ 安全已充分证明**：overrides 强制跨越大版本（svgo 声明 `css-select@^6` / `css-what@^7`，被覆盖为 7.x / 8.1），上游 `svg/svgo` 的 PR #2357 仍为 open、最新 svgo 仍是 4.1.0。**建议现阶段不合并**，等上游发布后升级；若 Phase 6 部署前要求零 High/Moderate 且上游仍未发布，再作为有记录、可回滚的临时缓解合并（详见 E.4）。
- **交接不一致项**【已验证】：见 A.4 / C.3 / E.5，主要包括：sitemap 实际含 65 个 `<loc>`（64 本地化 + 根路径）而非 64 个 URL；仓库缺少 `README.md`；多份规格仍写 `deploy.yml` / `FeatureLayout` / 旧守卫脚本名；`releases.json` 快照只有 3 条人工节选，而同步脚本实跑会写入 30 条 GitHub Release 完整正文；`deploy-pages.yml` 的 `pages: write` 与 `id-token: write` 声明在 workflow 顶层而非仅 deploy job；GitHub 仓库 `xiajiajun516/dsh-config-manager-website` 尚不存在（API 404），workflow 从未在远端运行。
- **接管结论**【已验证 + 判断】：当前项目状态健康、治理完整、可安全交由 DSH 继续维护；**Phase 5 未获授权，本次不启动**。在进入 Phase 5 之前，建议用户先就 SVGO 分支、Release 快照口径、Playwright/axe 新依赖与 Phase 6 建仓/部署逐项决策。

---

## A. 项目实际状态

### A.1 当前分支、HEAD 与工作区

| 项目 | 实测结果 | 结论 |
| --- | --- | --- |
| 当前分支 | `main` | 【已验证】 |
| HEAD | `aeed7ffe37eff1e137ac765e437a0c43151c4947`（2026-12-29 20:20:10 +0100，作者 `yzbtdmz1`） | 【已验证】与基线一致 |
| 工作区 | `git status --porcelain=v1 -b` 仅输出 `## main`（无暂存、无未暂存、无未跟踪文件） | 【已验证】干净 |
| 暂存区 | 无 | 【已验证】 |
| Stash | 空 | 【已验证】 |
| 标签 | 无本地 tag | 【已验证】 |
| Remote | 无（`git remote -v` 为空） | 【已验证】本地仓库，未关联任何远端 |
| 最近提交 | `aeed7ff` phase-4d；`7ff787b` governance baseline；`d875fc4` astro/zod + ADR-001；`1e00670` merge astro 7.5.4；`12e780c` phase-4c audit；`6e2bbc0` astro spike；`6dc0e99` phase-4c content；`0f67ea7` phase-4b；`87c5a2e` phase-4a；`aa46073` phase-3 stress | 【已验证】 |

### A.2 本地分支与整合关系

| 分支 | HEAD | 与 `main` 的关系 | 状态 |
| --- | --- | --- | --- |
| `main` | `aeed7ff` | — | 活动分支 |
| `spike/astro-7-upgrade` | `6e2bbc0` | 已通过 merge commit `1e00670` 合并进 `main`；`git branch --merged main` 列出；`git diff main...spike/astro-7-upgrade` 为空 | 【已验证】已合并 |
| `spike/svgo-overrides-test` | `3dfb461` | 基于 `d875fc4` 的 1 个提交；`main` 相对 `d875fc4` 领先 2 个提交（`7ff787b`、`aeed7ff`）；`git branch --no-merged main` 列出 | 【已验证】未合并 |

- `spike/svgo-overrides-test` 与 `main` 的改动文件集合：分支仅改 `package.json` + `package-lock.json`；`main` 自 `d875fc4` 以来也改了 `package.json`（新增 `sync:github` 脚本、`check:boundary` 加 `--baseline`）。旧式只读 `git merge-tree d875fc4 main spike/svgo-overrides-test` 未输出冲突标记，**推测**可干净合并，但本次**未实际合并**。【已验证（文件集合）/ 推测（无冲突）】
- 未发现其他未整合开发工作（无其他分支、无 stash、无未跟踪文件）。【已验证】

### A.3 与历史报告基线的差异对照

| 基线项 | 历史报告 | 本次实测 | 差异说明 |
| --- | --- | --- | --- |
| 主分支 / 最新提交 | `main` / `aeed7ff` | 同左 | 一致【已验证】 |
| Phase 4D | 已完成并提交 | 已包含在 `main`，所有 4D 交付可复现 | 一致【已验证】 |
| Astro / TypeScript | `7.5.4` / Strict | 安装 `astro@7.5.4`；`tsconfig` 继承 `astro/tsconfigs/strict` 并启用 `strict`、`noUncheckedIndexedAccess` | 一致【已验证】 |
| 多语言 / 本地化路由 | 中/英，`/zh-cn/`、`/en/` | 一致；32 对页面 | 一致【已验证】 |
| HTML 页面 | 66 | 66（`en` 32、`zh-cn` 32、`index.html`、`404.html`） | 一致【已验证】 |
| Sitemap URL | 64 | `dist/sitemap-0.xml` 实际 **65 个 `<loc>`**：64 个本地化 URL + 站点根 `/`；`sitemap-index.xml` 1 个 `<loc>` | **表述差异**：基线“64”只统计了本地化 URL；不是缺陷。冒烟脚本只断言 64 个本地化 URL【已验证】 |
| Governance | 8/8 PASS | `check-governance.mjs` 实际为 **7/7 项检查**（56 个必需文件、242 个相对链接）；8 路治理守卫为 **8/8** | 口径差异：基线的“8/8”对应守卫；两项均 PASS【已验证】 |
| Stress Test | 36/36 PASS | 36/36 PASS | 一致【已验证】 |
| Unit Tests | 25/25 PASS | 25/25 PASS（6 suite，约 337 ms） | 一致【已验证】 |
| Typecheck | PASS | 46 文件，0 errors / 0 warnings / 0 hints | 一致【已验证】 |
| Build | PASS | 临时目录新鲜构建 66 页（1.42s）；Pagefind 2 语言 / 64 页 / 7,103 词；与现有 `dist/` 191 个文件逐字节一致 | 一致【已验证】 |
| Distribution Smoke Test | PASS | 66/66、64/64 本地化、3,335 引用、21/21 HTTP 200、0 错误 | 一致【已验证】 |
| 本地分支 | main / astro spike 已合并 / svgo spike 未合并 | 一致 | 一致【已验证】 |
| 主仓库（只读） | 报告中提到外部并发改动 | 主仓库当前 HEAD `d83f5e33`（`v0.20.0-26-gd83f5e33`），工作区干净；仅执行了 `git status/log/describe` 读取 | 外部仓库已继续前进；未发现新的未授权改动【已验证】 |

### A.4 其他交接差异（须用户知悉）

1. **`README.md` 缺失**【已验证】：仓库根目录不存在 `README.md`/`README.zh-CN.md`，但 [DIRECTORY-STRUCTURE.md](../architecture/DIRECTORY-STRUCTURE.md) 将其列为规范文件（`Website repo overview, local dev, build & deploy guide`）。`check-governance.mjs` 的必需文件清单未包含它，因此检查仍通过。
2. **规格文档中的命名漂移**【已验证】：多份规范仍引用 `.github/workflows/deploy.yml`（实际是 `deploy-pages.yml`）、`FeatureLayout`（实际 layouts 只有 `BaseLayout.astro`、`DocsLayout.astro`）、`scripts/check-css-tokens.mjs` / `scripts/check-translations.mjs`（实际是 `scripts/guards/check-design-tokens.mjs` / `check-bilingual-parity.mjs`）、以及 `needs: verify`（实际部署 gate job 名为 `verify-and-build`）。清单见 C.3。
3. **Workflow 权限范围与策略文字不一致**【已验证】：[SECURITY-POLICY.md](../quality/SECURITY-POLICY.md) §2 要求 `pages: write` / `id-token: write` 只授予 deploy job，但 `deploy-pages.yml` 在 workflow 顶层声明这三项权限，因此 `verify-and-build` job 也会拿到这些 token 权限。未使用 `permissions: write-all`，不构成高危问题。
4. **Release 快照与同步脚本输出不一致**【已验证】：详见 E.5 / F.3。
5. **无远端 / 未建仓 / 未部署**【已验证】：`git remote -v` 为空；GitHub API `GET /repos/xiajiajun516/dsh-config-manager-website` 与 `/pages` 均返回 404；用户 `xiajiajun516` 的公开仓库列表中只有主仓库与 `dsh-data-dirs`。因此 3 个 workflow 只在文件层面通过静态检查，**从未在 GitHub 上真实运行**；Phase 6 未开始，符合交接说明的授权边界。
6. **主仓库仍在演进**【已验证】：`src/data/github.json` 记录的 stars=469、forks=31、latest release=`v0.20.0`（published `2026-12-29T14:56:12Z`）在审计时与 GitHub API 实时值一致；主仓库 main 分支已推进到 `v0.20.0-26-gd83f5e33`，但最新正式 Release 仍是 `v0.20.0`。网站内容继续锁定已发布基线 `v0.20.0`，符合 [SOURCE-OF-TRUTH.md](../docs/SOURCE-OF-TRUTH.md) / 文档版本规则。

---

## B. 项目架构理解

### B.1 技术栈（`package.json` + 实际安装）

| 层 | 声明 | 实际安装 | 备注 |
| --- | --- | --- | --- |
| SSG | `astro: ^7.5.4` | `7.5.4` | 静态输出 `output: 'static'`，Vite 8 / Rolldown，Shiki 4 |
| SEO/Sitemap | `@astrojs/sitemap: ^3.3.0` | `3.7.8` | 配置 `site` / `base` / `trailingSlash: 'always'` / 双语 `i18n` |
| 类型检查 | `@astrojs/check: ^0.9.4`、`typescript: ^5.8.2` | `0.9.12`、`5.9.3` | `typecheck = astro check && tsc --noEmit` |
| 静态搜索 | `pagefind: ^1.3.0` | `1.6.0` | 构建后 `pagefind --site dist`，索引 CJK + 英文 |
| 运行时要求 | `engines.node: "^22.23.4 \|\| >=24.0.0"` | 本机 Node 24.13.0 | CI 固定 Node 24 |
| 传递安全依赖 | — | `svgo@4.1.0` → `css-select@6.0.0` → `css-what@7.0.0` / `domutils@3.2.2` | 仅 `astro` 引入（见 E） |
| 锁文件 | `package-lock.json`（lockfile v3），375 个 package 条目 | — | `npm ls` 未报告 invalid 依赖 |

**直接依赖仅有 5 个**：`astro`、`@astrojs/sitemap`、`@astrojs/check`、`pagefind`、`typescript`。任何新增依赖须遵守 [TECHNOLOGY-DECISIONS.md](../architecture/TECHNOLOGY-DECISIONS.md) §3 的准入策略；核心 runtime/build 依赖需要 ADR。

### B.2 目录结构（顶层 + `src/`）

```text
dsh-config-manager-website/
├── .governance/        # 宪章、原则、Agent 规则、变更政策、ADR、漂移预防、外部基线
├── architecture/       # 系统架构、站点地图、数据同步、目录结构、技术决策、集成契约
├── design/             # 设计系统、组件注册表、实施规范、IA、品牌、UX、响应式、无障碍
├── docs/               # 文档标准、内容结构、双语内容地图、翻译策略、内容评审、事实来源
├── quality/            # 质量门槛、治理压力测试、测试策略、安全策略、发布策略
├── templates/          # 页面/功能/ADR/Changelog 模板
├── audit/              # Phase 0–4D 审计与评估报告（本次新增本接管审计）
├── scripts/            # check-governance / run-guards / run-stress-test / sync-github-data / check-dist-smoke / generate-og-image
│   └── guards/         # 8 个独立零依赖治理守卫
├── src/                # Astro 源码（实测 101 个文件）
│   ├── pages/          # 路由：/、404、[lang]/、[lang]/features/、changelog、community、[lang]/{docs,features,developers}/[...slug]
│   ├── layouts/        # BaseLayout.astro、DocsLayout.astro
│   ├── components/     # ui（17 个）、layout（2 个）、docs（2 个），共 21 个 .astro
│   ├── content/        # features / docs / developers × {zh-cn, en}，共 56 篇 Markdown（28 对）
│   ├── data/           # github.json、releases.json（带 fetchedAt 的快照）
│   ├── i18n/           # ui.ts（405 行）、routing.ts
│   ├── lib/            # github.ts、navigation.ts、search-controller.ts、theme.ts
│   ├── styles/         # tokens.css（158 行 / 140 个 --dcm-* 定义）、base.css、prose.css、reset.css
│   └── content.config.ts
├── public/             # favicon、robots.txt、images（品牌/社区图表/双语图表/截图/PROVENANCE.md）
├── tests/unit/         # 6 个 node:test 文件（github、navigation、routing、search、sync-github-data、theme）
├── .github/workflows/  # ci.yml、deploy-pages.yml、sync-releases.yml
├── astro.config.mjs、tsconfig.json、package.json、package-lock.json、.gitignore
```

### B.3 页面路由（实测 66 个 HTML）

| 分组 | 对数 | 本地化页面 | 路由 |
| --- | ---: | ---: | --- |
| 系统/根 | — | 2 | `/`（语言检测，按 `dcm-lang` / `navigator.languages` 跳转）、`/404.html` |
| Hub 与特殊页 | 4 | 8 | `/<lang>/`、`/<lang>/features/`、`/<lang>/changelog/`、`/<lang>/community/` |
| `features/` | 6 | 12 | `backup-restore`、`export-import`、`migration`、`sync`、`rewind-rescue`、`ecosystem` |
| `docs/` | 13 | 26 | `introduction`、`installation`、`quick-start`、`basic-usage`、`backup-guide`、`restore-guide`、`import-export-guide`、`migration-guide`、`sync-guide`、`offline-cli-guide`、`security-guide`、`troubleshooting`、`faq` |
| `developers/` | 9 | 18 | `architecture-overview`、`project-structure`、`development-setup`、`contributing`、`contracts-and-formats`、`agent-tools`、`extensions-and-plugins`、`testing-guide`、`release-process` |
| **合计** | **32** | **64** | **+ `/` + `/404.html` = 66 个 HTML** |

- 构建产物实测：`dist/` 共 191 个文件（含 Pagefind 索引；本次未改动 `dist/`，临时构建与之一致）。【已验证】
- 路由与 [SITE-SITEMAP.md](../architecture/SITE-SITEMAP.md) 一致；`/<lang>/docs/` 不设独立索引页，导航直接指向 `/<lang>/docs/introduction/`。

### B.4 组件体系

- **UI 基础组件（`src/components/ui/`，17 个）**：`Alert`、`AssetPicture`、`Badge`、`Breadcrumbs`、`Button`、`Card`、`CodeBlock`、`Dialog`、`Dropdown`、`Kbd`、`LocaleSwitcher`、`ReleaseCard`、`SearchModal`、`StatsBar`、`Table`、`Tabs`、`ThemeToggle`。
- **布局（`src/components/layout/`，2 个）**：`SiteHeader`、`SiteFooter`。
- **文档（`src/components/docs/`，2 个）**：`DocsSidebar`、`TableOfContents`。
- 规范 [UI-COMPONENTS.md](../design/UI-COMPONENTS.md) 定义 11 个核心组件（Button、Navigation、Card、Dialog、Tabs、Dropdown、Search、Code Block、Alert、Table、Footer）+ 若干辅助微组件；组件复用守卫实测通过，页面无内联样式 hack。【已验证】
- **注意**：规格中的 `src/components/sections/` 与 `FeatureLayout` 目前不存在；实际页面直接在 `src/pages/[lang]/**` 中以 Layout + 现有组件组装。属文档漂移，不是功能缺陷。

### B.5 设计系统

- 单一锁定 token 源：`design/DESIGN-SYSTEM.md` ↔ `src/styles/tokens.css`（140 个 `--dcm-*` 定义，覆盖颜色 Light/Dark、主题切换、字体、间距、布局、圆角、边框、阴影、z-index、断点、动效）。【已验证】
- 主题：`system`（默认）/ `light` / `dark`，`localStorage` key `dcm-theme`，`<head>` 内联脚本在首绘前设置 `data-theme` / `data-theme-pref`，无 FOUC；遵循 `prefers-color-scheme`。实现细节在 `BaseLayout.astro`、`src/lib/theme.ts`、`ThemeToggle.astro`。
- 约束：除 `tokens.css` 外禁止裸 hex/rgb；`check-design-tokens` 实测 0 违规；`check-component-reuse` 通过。
- 无障碍/响应式：规范要求 WCAG 2.1 AA、跳转主内容链接、landmark、键盘可达、`:focus-visible`、44×44 移动触控目标、375/768/1024/1440 四档零水平溢出。**当前尚无 Playwright/axe 自动化验证**，仅规范与人工设计（Phase 5 目标）。【已验证（规范存在）/ 尚未验证（真实浏览器行为）】

### B.6 多语言机制

- 对称 `/zh-cn/...`、`/en/...`；根 `/` 读取已保存偏好或浏览器语言后跳转，`<noscript>` 显示两语言链接。
- 所有 UI 文案集中在 `src/i18n/ui.ts`（405 行，强类型字典）；`src/i18n/routing.ts` 负责 locale 解析/切换/base 前缀；`src/lib/github.ts` 等使用 base-aware 路径。
- 双语内容：56 篇 Markdown 全部配对，`sourceHash` 全为 `"v0.20.0"`、`lastVerified` 全为 `"2026-12-29"`；`check-bilingual-parity` 实测对称；`check-content-standards` 通过（kebab-case、必需 frontmatter、H2→H3 层级、标注语言代码围栏）。
- Zod schema（`src/content.config.ts`，使用 `astro/zod`）强校验 9 个字段：`title`、`description`、`lang`、`section`、`order`、`status`、`lastVerified`、`sourceRef`、`sourceHash`；非法 frontmatter 会使构建失败。【已验证】

### B.7 数据来源与同步

- 权威上游：`xiajiajun516/dsh-config-manager`（只读）；事实优先级见 [SOURCE-OF-TRUTH.md](../docs/SOURCE-OF-TRUTH.md)。
- 快照：`src/data/github.json`（`status: ok`，`fetchedAt: 2026-12-29T18:34:40.000Z`，stars 469、forks 31、license MIT、latestRelease `v0.20.0`）与 `src/data/releases.json`（同 `fetchedAt`，3 条 Release 记录）。【已验证】
- 同步脚本：`scripts/sync-github-data.mjs` 仅请求两个 GitHub GET 端点（repo 元数据、`releases?per_page=30`），15s 超时、仅对 502/503/504/网络错误重试 2 次（1s、3s）、403/429 不重试；HTML/脚本/事件处理器/危险协议清洗；失败时保留旧有效快照（保留原 `fetchedAt`），无旧快照时写 `status: "unavailable"`；对“仅 `fetchedAt` 变化”有防抖动（3 天）与 Release 评审清单输出；无 npm 下载统计调用。
- 失败保护验证：6 个 `sync-github-data` 单元测试覆盖 503 重试、重试耗尽保留、403/429 不重试、空/畸形 payload 拒绝、无旧快照降级、抗抖动与 tag 变更清单，本次 6/6 通过。【已验证】
- **快照口径差异**【已验证】：`node scripts/sync-github-data.mjs --dry-run` 退出 0，输出 `githubUpdated=false, releasesUpdated=true`；GitHub API 实际返回 30 个 Release（v0.20.0 完整正文 6,741 字符，中英双语），而仓库 `releases.json` 只有 3 条且正文是人工摘要（v0.20.0 为 279 字符，且不是 API 正文的子串）。说明当前快照不是同步脚本的真实输出，首次定时同步会大幅重写 `releases.json`。详见 E.5 / F.3。

### B.8 构建与部署架构

- `astro.config.mjs`：`site: 'https://xiajiajun516.github.io'`、`base: '/dsh-config-manager-website'`、`trailingSlash: 'always'`、`output: 'static'`、Sitemap 双语 `i18n`、Shiki `github-light`/`github-dark`（`defaultColor: false`）。
- `npm run build` = `astro build && pagefind --site dist`；`npm run preview` = `astro preview`。
- Workflow（均通过 `check-ci-gates`，文件级检查）：

| Workflow | 触发 | 权限（顶层） | 关键行为 | 备注 |
| --- | --- | --- | --- | --- |
| [ci.yml](../.github/workflows/ci.yml) | push/PR `main`、`workflow_dispatch` | `contents: read` | Node 24；governance、8 守卫（含 boundary/ci）、stress、typecheck、test、build、smoke | 无 `continue-on-error` |
| [deploy-pages.yml](../.github/workflows/deploy-pages.yml) | push `main`、`workflow_dispatch` | `contents: read`、`pages: write`、`id-token: write` | `verify-and-build` job 跑完整门槛并上传 Pages 产物；`deploy` job `needs: verify-and-build`；`actions/deploy-pages@v4` | 权限声明在顶层（与 SECURITY-POLICY §2 的“仅 deploy job”不一致）；actions 使用 tag 而非 SHA |
| [sync-releases.yml](../.github/workflows/sync-releases.yml) | 每日 `0 2 * * *` UTC、`workflow_dispatch` | `contents: write` | 运行同步脚本（注入 `GITHUB_TOKEN`）；tests + truthfulness/boundary guards + build + smoke；仅当 `src/data/{github,releases}.json` 变化时 commit & push | 未实际运行过（无远端） |

- **部署未发生**：无 remote、GitHub 仓库 404、无 Pages 配置；首次部署属 Phase 6，需用户明确批准。【已验证】

---

## C. 治理规范理解

### C.1 规则体系（已通读）

| 领域 | 关键文件 | 核心要求 |
| --- | --- | --- |
| 入口与硬边界 | [AGENTS.md](../AGENTS.md) | 任务前必读顺序；主仓库 `xiajiajun516/dsh-config-manager` 只读；事实零编造；复用优先；双语同步；禁止绕过质量门禁；未经批准不得加依赖或换栈；严格范围控制；规则冲突走变更提案 |
| 宪章 | [.governance/PROJECT-CHARTER.md](../.governance/PROJECT-CHARTER.md) | 产品定位（产品网站+文档+开发者门户+社区中心）；受众；职责边界；仅 `zh-CN`/`en`；Astro 7 + TS strict + CSS tokens + Pagefind + GitHub Pages；非目标（无后端/无假指标/不自动覆写文档）；宪章锁定，改动需 ADR + 维护者批准 |
| 原则 | [.governance/PRINCIPLES.md](../.governance/PRINCIPLES.md) | P1 规则先于产品；P2 事实优先；P3 单一事实源；P4 克制/反过度设计；P5 Token 驱动一致；P6 双语对等；P7 自动化优先；P8 显式失败而非静默绕过 |
| Agent 规则 | [.governance/AGENT-RULES.md](../.governance/AGENT-RULES.md) | A1 复用；A2 不单方面改标准；A3 不绕过检查；A4 不编造事实（需标注状态）；A5 不擅自加依赖；A6 严格范围；A7 不碰无关文件；A8 架构变更需文档+ADR；A9 保护主仓库；A10 仓库零密钥 |
| ADR | [.governance/DECISIONS.md](../.governance/DECISIONS.md) | 追加式账本；10 个必需字段；状态仅 `Proposed/Accepted/Deprecated/Superseded`；现有 ADR-001…006 均为 `Accepted`：Astro 7 栈、独立仓库与主仓库只读、双语 URL 与根跳转、锁定 `--dcm-*` token 与无 FOUC 主题、GitHub 快照同步、8 守卫 + 压力测试 |
| 变更流程 | [.governance/CHANGE-POLICY.md](../.governance/CHANGE-POLICY.md) | 3 类变更分级；重要规范变更走 7 步：说明理由→影响面→跨规范冲突检查→更新规范→补 ADR→更新自动检查→向后兼容验证；紧急修复 48h 内补齐流程 |
| 漂移预防 | [.governance/DRIFT-PREVENTION.md](../.governance/DRIFT-PREVENTION.md) | 任务前 4 点检查（规范/架构/组件/ADR）与任务后 8 点检查；规则→检查映射；发现漂移必须显式记录并补自动化；主仓库外部并发修改的基线哈希策略（不可弱化守卫） |
| 文档 | [DOCUMENTATION-STANDARDS.md](../docs/DOCUMENTATION-STANDARDS.md)、[CONTENT-STRUCTURE.md](../docs/CONTENT-STRUCTURE.md)、[TRANSLATION-POLICY.md](../docs/TRANSLATION-POLICY.md)、[SOURCE-OF-TRUTH.md](../docs/SOURCE-OF-TRUTH.md) | 内容仅 zh-cn/en 且 1:1 配对；kebab-case；9 项 frontmatter；代码块必须标语言；图片须真实/有 alt/标注演示；内链带 base；文档版本对齐最新 Release（当前 v0.20.0）；技术术语表；事实冲突按“代码>契约>架构文档>概览>网站”优先级处理并记录 |
| 设计 | [DESIGN-SYSTEM.md](../design/DESIGN-SYSTEM.md)、[UI-COMPONENTS.md](../design/UI-COMPONENTS.md)、[ACCESSIBILITY.md](../design/ACCESSIBILITY.md)、[RESPONSIVE-RULES.md](../design/RESPONSIVE-RULES.md) | 锁定 `--dcm-*`；Light/Dark/System；零 FOUC；仅复用已注册组件；WCAG 2.1 AA（≥4.5:1、跳转链接、键盘、focus-visible、reduced motion）；四档视口零水平溢出、44×44 触控目标；设计改动需理由+对比度验证+影响面 |
| 质量 | [QUALITY-STANDARDS.md](../quality/QUALITY-STANDARDS.md)、[TESTING-STRATEGY.md](../quality/TESTING-STRATEGY.md) | 9 项门禁 G1–G9 与“禁止绕过”；CI 顺序 G1→G2→G3→G4→G6→G7→G8→G9→Deploy；部署 `needs` 所有必需门禁；五层测试金字塔（静态治理→编译/schema→单测→构建产物→Playwright/axe） |
| 安全 | [SECURITY-POLICY.md](../quality/SECURITY-POLICY.md) | 仓库零密钥；CI 最小权限（`contents: read`，Pages 写权限只给 deploy job）；第三方 Actions 尽量按 SHA 固定；Dependabot（Phase 5）；客户端零第三方脚本；Release 正文清洗；localStorage 仅非敏感 UI 偏好并 try/catch；外链 `rel="noopener noreferrer"` |
| 发布 | [RELEASE-POLICY.md](../quality/RELEASE-POLICY.md) | `main` 为唯一可部署分支；部署须全部门禁通过；失败即中断并保留旧站；发布同步只更新快照、不自动改写文档；回滚用 `git revert` 禁止强推；文档 `sourceHash` 记录上游版本 |
| 集成契约 | [INTEGRATION-CONTRACTS.md](../architecture/INTEGRATION-CONTRACTS.md)、[DATA-SYNC-ARCHITECTURE.md](../architecture/DATA-SYNC-ARCHITECTURE.md) | 主仓库只读；GitHub API 仅由脚本经 CI 调用（访客浏览器不直连）；禁用 npm 下载统计；社区仅 GitHub 渠道、禁 Discord；GitHub Pages 子路径 `/dsh-config-manager-website/`、无自定义域名 |

### C.2 门禁实现现状（对照 G1–G9）

| 门禁 | 规范要求 | 当前实现 | 状态 |
| --- | --- | --- | --- |
| G1 Governance | `check-governance.mjs` | 7/7 PASS | 【已验证】生效 |
| G2 Guards | 8 个守卫 + 压力测试 | 8/8 + 36/36 PASS | 【已验证】生效 |
| G3 Lint/Format | TS/Astro/Markdown 格式与常见错误 | 无 lint 脚本/配置，CI 无此步骤 | **未实现**（规范标注 Phase 4–5，但 Phase 4 已完成）【已验证】 |
| G4 Typecheck | `astro check && tsc --noEmit` | 46 文件 0/0/0 | 【已验证】生效 |
| G5 内容校验 | Astro Content Collections Zod | 构建时校验；schema 存在 | 【已验证】生效 |
| G6 Build+Pagefind | `astro build && pagefind --site dist` | 66 页 / 2 语言 / 64 页 / 7,103 词 | 【已验证】生效 |
| G7 单元测试 | `node --test tests/unit/*.test.ts` | 25/25 | 【已验证】生效 |
| G8 Link Check | 内外链检查 | 仅 `check-dist-smoke.mjs` 校验站内 `href/src` 与 21 个 HTTP 路由；无外部链接检查 | 部分实现；外链检查 Phase 5【已验证】 |
| G9 Playwright + axe | E2E/响应式/键盘/无障碍 | 无 Playwright/axe 依赖与测试 | 未实现；Phase 5【已验证】 |

- `package.json` 的 `check:all` 仅包含 `check:governance && check:guards && typecheck && test && build`，**不包含** `check:stress` 与 `check-dist-smoke.mjs`；真实 CI 会运行它们。属 DX 口径差异，未导致假绿。
- 依赖准入：`@playwright/test`、`@axe-core/playwright` 等尚未加入 `package.json`；按 A5/技术决策 §3，新增前须按流程获得批准（测试工具可作为 dev 依赖在 PR 说明，但需用户同意）。

### C.3 规范与实现之间的漂移清单（须在获准后修正）

| # | 漂移 | 证据 | 严重度 |
| --- | --- | --- | --- |
| 1 | `README.md` 缺失，而目录规范将其列为必需说明 | [DIRECTORY-STRUCTURE.md](../architecture/DIRECTORY-STRUCTURE.md) 第 11 行；仓库根目录无此文件 | 低–中（DX） |
| 2 | 部署 workflow 名称：规范写 `deploy.yml`，实际 `deploy-pages.yml`；`needs: verify` vs 实际 `needs: verify-and-build` | [SYSTEM-ARCHITECTURE.md](../architecture/SYSTEM-ARCHITECTURE.md) 第 78 行、[RELEASE-POLICY.md](../quality/RELEASE-POLICY.md) 第 8 行、[SECURITY-POLICY.md](../quality/SECURITY-POLICY.md) 第 14 行、[DIRECTORY-STRUCTURE.md](../architecture/DIRECTORY-STRUCTURE.md) 第 107 行 | 低 |
| 3 | `FeatureLayout` 被多处描述为现有布局，实际只有 `BaseLayout`、`DocsLayout` | SYSTEM-ARCHITECTURE 第 46 行、INFORMATION-ARCHITECTURE 第 40 行、DIRECTORY-STRUCTURE 第 89 行 | 低 |
| 4 | 守卫脚本旧名：`check-css-tokens.mjs`、`check-translations.mjs`，实际为 `scripts/guards/check-design-tokens.mjs`、`check-bilingual-parity.mjs` | PRINCIPLES、TRANSLATION-POLICY、TESTING-STRATEGY、audit/governance-audit.md | 低 |
| 5 | `deploy-pages.yml` 把 `pages: write` / `id-token: write` 放在顶层，`verify-and-build` 也继承；规范要求仅 deploy job 拥有 | SECURITY-POLICY §2 vs `.github/workflows/deploy-pages.yml` 第 8–11 行 | 低–中（供应链最小权限） |
| 6 | Actions 使用 `@v4`/`@v3` tag 而非 commit SHA；规范要求“where practical”固定 SHA | 3 个 workflow | 低 |
| 7 | `releases.json` 快照为 3 条人工摘要，非同步脚本输出（脚本会写入 30 条完整 Release 正文） | `--dry-run` 输出、GitHub API 对比 | 中（数据一致性/待决策） |
| 8 | `--reflog` 显示 Phase 4D 中曾有 `spike/svgo-overrides-test` 检出与回切；无遗留改动 | 工作区干净 | 无 |
| 9 | 主仓库 HEAD 已推进（`bf9b81e`/`57dd5daa` → `d83f5e33`），基线中的 6 条外部改动已被外部提交消化 | boundary 守卫输出 6 条 baseline note；主仓库 clean | 无（外部演进） |
| 10 | Dependabot 配置缺失（规范列为 Phase 5） | `.github/` 仅 3 个 workflow | 低（待办） |
| 11 | 本次新增 `audit/dsh-handover-audit.md`，`check-governance` 的必需文件清单未包含它（非必需） | — | 无 |

---

## D. 历史阶段验收（Phase 4A–4D）

> 说明：由于当前 `main` 已包含后续阶段，无法回退到各阶段时点重跑；下表“历史报告”列为该阶段当时输出的记录，“本次验证”列是当前树上可复现的证据。结论全部基于当前实测，不把历史数字当作当前事实。

| 阶段 | 历史报告要点 | 本次验证证据 | 结论 |
| --- | --- | --- | --- |
| **Phase 4A** | Astro 5 初始化 + 首页垂直切片；10 个 HTML（`/`、`/404`、`zh-cn`/`en` + 3 对种子页）；9 个单测；typecheck 31 文件；build 10 页；smoke 14/14 文件、265 引用、13/13 HTTP | 对应种子内容（`docs/quick-start`、`features/backup-restore`、`developers/architecture-overview` 中英）均在当前 56 篇中；首页与 404 存在；当前测试/构建/冒烟覆盖并超过该时点。源码中 `src/lib/theme.ts`、`routing.ts` 等 4A 逻辑仍在 | **完整**【已验证（当前包含）/ 历史报告（时点数字）】 |
| **Phase 4B** | 统一 `DocsLayout`；`Table`、`DocsSidebar`、`TableOfContents`、`ReleaseCard`；搜索控制台键盘/ARIA/locale 过滤；`/features/` 索引；18 单测；43 文件 typecheck；12 页 | 4 个组件均存在；`src/lib/search-controller.ts` 存在且 `search.test.ts` 4 个用例通过（过滤、高亮、状态机/键盘、异步竞态）；`navigation.test.ts` 3 个用例通过；`/features/` 路由存在 | **完整**【已验证（组件与测试存在）/ 历史报告（时点数字）】 |
| **Phase 4C** | 56 篇双语 Markdown（28 对）；社区页（仅 GitHub、无双语外不实链接、真实 SVG 图表）；32 对路由规划；18 单测；64 HTML 时点 | 当前 56 篇（features 12、docs 26、developers 18）；全部 `sourceHash: v0.20.0`、`lastVerified: 2026-12-29`；`community.astro` 存在且冒烟校验真实图表；双语奇偶守卫通过 | **完整**【已验证】 |
| **Phase 4D** | Astro 7.5.4 整合（合并 `spike/astro-7-upgrade` + `astro/zod` 迁移 + ADR-001 修订）；Changelog 路由；GitHub 同步脚本 + 6 个单测；3 个 workflow；OG 封面 1200×630；SEO 审计；governance 7/7、guards 8/8、stress 36/36、tests 25/25、typecheck 46 文件、build 66 页、smoke 66/66 / 64/64 / 3,335 / 21/21 | 全部逐项复现：`package.json` 与安装版本 7.5.4；`content.config.ts` 使用 `astro/zod`；`changelog.astro` 存在且出页；`sync-github-data.mjs` 及其 6 个单测通过；3 个 workflow 存在且 `check-ci-gates` 通过；OG 封面冒烟校验 PNG 魔数与 1200×630；SEO 标签全量冒烟通过；治理/守卫/压力/单测/类型/构建数字均与报告一致（临时构建与 `dist` 逐字节一致） | **完整**【已验证】 |
| **Astro 7.5.4 整合** | 通过 `--no-ff` 合并 `6e2bbc0`，迁移 `astro/zod`，ADR-001 修订 | `git branch --merged main` 包含 `spike/astro-7-upgrade`；`package.json` 声明 `^7.5.4`、安装 `7.5.4`；`@astrojs/sitemap@3.7.8` 兼容；无 `esbuild` 审计项；无 `astro` 直接告警（仅经 `svgo` 传递）；Vite 8 / Rolldown 为【历史报告】，本次未单独核对 `vite`/`rolldown` 版本 | **完成**【已验证】 |
| **双语完整性** | 32 对、64 本地化页面 | 56 篇内容 + 4 对 Hub 页面；双语言路由各自 32 个 HTML；UI 键完全对称；`hreflang` 三标签每页校验通过 | **完整**【已验证】 |
| **Changelog** | `/<lang>/changelog/` 使用 `ReleaseCard` + 清洗后的 `releases.json` | 页面存在；冒烟断言 `dcm-release` 与 `v0.20.0` 通过；但快照口径与同步脚本不一致（见 E.5） | **功能正常/数据口径待决**【已验证】 |
| **GitHub 数据同步失败保护** | 超时、重试、403/429 不重试、保留旧快照、unavailable 降级、清洗、防抖、清单 | 6 个单测全部通过；源码审查确认实现与规范一致；实测 `--dry-run` 在 API 可用时成功，但揭示 `releasesUpdated=true` | **保护机制完整**【已验证】 |
| **SEO / Open Graph** | 每页 title/description/canonical/hreflang/og/twitter/og:image；首页 JSON-LD；OG 1200×630 | `check-dist-smoke.mjs` 实测 66 页全量校验通过（含 404 的 title 检查、JSON-LD `SoftwareApplication`、`og-cover.png` 尺寸与魔数、robots/sitemap 资产存在） | **通过**【已验证】 |
| **CI / 同步 / Pages Workflow** | 3 个 workflow，Node 24，无 PAT、无 `continue-on-error`、无 `write-all`；`check-ci-gates` 通过 | 文件存在、静态检查通过；人工审查确认满足核心要求，但发现权限范围与 action 固定方式两项轻微偏差（C.3 #5/#6）；未在 GitHub 上运行过 | **文件合规/运行未验证**【已验证（文件）/ 尚未验证（远端运行）】 |
| **主仓库只读边界** | 网站任务零写入主仓库；并发外部改动用 baseline 记录 | `check-main-repo-boundary` 通过并报告 6 条 baseline note（文件已被外部提交消化）；主仓库 `git status` 空；本次审计只执行只读 git 命令 | **遵守**【已验证】 |

> 注：`npm ls` 显示 `vite` 版本未在本次单独输出；`astro@7.5.4` 的传递依赖树中包含 Vite 8 / Rolldown 是【历史报告】所述，本次未独立核对 `vite`/`rolldown` 具体版本；`npm audit` 与安装树确认 `esbuild` 不再是审计项。该细节不影响验收结论，但严格标注为“未单独验证”。

---

## E. 安全审计

### E.1 `main` 上 `npm audit`（本次实测，2026-12-29）

```json
{"info":0,"low":0,"moderate":3,"high":2,"critical":0,"total":5}
```

| 包 | 严重度 | 直接? | 安装版本 | 修复版本（npm 当前建议） | 传递路径 / 说明 |
| --- | --- | --- | --- | --- | --- |
| `css-select` | High | 否 | `6.0.0` | `7.0.0` | `astro → svgo@4.1.0 → css-select`；其依赖 `css-what` |
| `domutils` | High | 否 | `3.2.2` | `4.1.2` | 经 `css-select@6.0.0` 引入；多条 ReDoS/CPU 类公告（范围 `<=4.0.2`） |
| `astro` | Moderate | 是 | `7.5.4` | 仅建议降级到 `5.15.9`（`isSemVerMajor`） | **仅因传递依赖 svgo 被标记**；对 `astro` 本身的 13 条公告已在 7.5.4 修复 |
| `css-what` | Moderate | 否 | `7.0.0` | `8.1.0` | 经 svgo 与 css-select 引入；公告范围 `2.0.0 – 8.0.0` |
| `svgo` | Moderate | 否 | `4.1.0` | 无更新版本（npm 最新仍是 4.1.0） | 因 `css-select` / `css-what` 被标记 |

- **修复建议中的陷阱**：`npm audit` 给出的唯一自动修复是把 `astro` 降级到 `5.15.9`（semver-major）。**禁止采用**（`npm audit fix --force` 被规则明文禁止），否则会重新引入 Astro 5 时代的 13 条直接公告（含 Critical/RCE 级）。【已验证（审计输出）/ 历史报告（13 条具体编号）】
- 已消除项（对比 Phase 4B–4C 的 9 条）【历史报告 + 已验证当前树】: `astro` 13 条、`sharp` 3 条、嵌套 `zod@3.25.76`、`zod-to-ts`、`esbuild` 均不再出现在当前 `npm audit` 输出与 `npm ls` 树中；当前 `npm ls` 显示 `svgo@4.1.0 → css-select@6.0.0 → css-what@7.0.0 + domutils@3.2.2`。
- **可选暴露面**【已验证（配置/源码检索）】：Astro 仅在 SVG 组件管线（`experimental.svgOptimizer` / `astro/config` 导出的 `svgoOptimizer`、`vite-plugin-assets` 的 `parseSvg`）中懒加载 `svgo`；站点 `astro.config.mjs` 未配置 `experimental.svgOptimizer`，站点图片均位于 `public/` 并以静态 `/dsh-config-manager-website/...` 路径引用，不经过 Vite SVG 转换。因此 **当前构建与部署产物不会执行 svgo**；5 条告警属于构建工具链卫生问题，不是已部署网站的可利用运行时漏洞。注意这也是为什么“构建通过”不能用来证明 svgo 兼容性——构建没有真正走 svgo 路径。

### E.2 `spike/svgo-overrides-test`（`3dfb461`）修改分析

**修改范围**：仅 `package.json`（+9 行）与 `package-lock.json`（+89/−52 行，132 行变化）。

```json
"overrides": {
  "svgo": {
    "css-select": "^7.0.0",
    "css-what": "^8.1.0"
  },
  "css-select": {
    "domutils": "^4.1.2"
  }
}
```

- **依赖解析结果**（本人在仓库外临时副本执行 `npm ci` 后 `npm ls`）：`svgo@4.1.0 → css-select@7.0.0 → css-what@8.1.0 + domutils@4.1.2`；顶层提升 `css-select@7.0.0`、`css-what@8.1.0`、`domutils@4.1.2`；无 invalid 标记。【已验证】
- **lockfile 变化**（`main` → 分支）：`boolbase 1.0.0→2.0.0`、`css-select 6.0.0→7.0.0`、`css-what 7.0.0→8.1.0`、`dom-serializer 2.0.0→3.2.0`、`domelementtype 2.3.0→3.0.0`、`domhandler 5.0.3→6.0.1`、`domutils 3.2.2→4.1.2`、`nth-check 2.1.1→3.0.1`；移除 `dom-serializer/node_modules/entities@4.5.0`，新增 `entities@9.0.0`；package 条目总数 `375 → 375`；`svgo` 仍为 `4.1.0`，其 lockfile 中声明的依赖范围仍是 `css-select ^6.0.0` / `css-what ^7.0.0`（被 overrides 强制覆盖）。【已验证】
- **引擎要求**：`css-select@7.0.0`、`css-what@8.1.0`、`domutils@4.1.2`、`domhandler@6`、`boolbase@2`、`nth-check@3`、`dom-serializer@3`、`entities@9` 均为 ESM-only，`engines.node >= 20.19.0`。本项目要求 `^22.23.4 || >=24.0.0`、CI Node 24，**兼容**【已验证（registry 元数据 + npm ls）】。
- **上游 API 兼容性证据**：
  - `svgo@4.1.0` 仅从 `css-select` 导入 `is`、`selectAll`、`selectOne`（`node_modules/svgo/lib/xast.js`），并使用自带 adapter（`lib/svgo/css-select-adapter.js`）；`lib/style.js` 使用 `csswhat.parse` 与 `csswhat.isTraversal`。已核对源码导入点。【已验证】
  - `css-select@7.0.0` 的官方 breaking changes（GitHub Release 2026-03-22）：ESM only、Node ≥20.19、移除 `_compileToken`、移除 `aliases`/`filters`/`pseudos` 再导出、移除 `./package.json` 导出、`:enabled` 仅匹配表单元素；新增 `:lang()` 与 `nth-*` 的 `of` 语法。svgo 未使用被移除的导出，`:enabled` 语义变化对 SVG 基本无影响。【已验证（上游 Release 说明）/ 推测（对 SVG 无影响）】
  - `svg/svgo` **Issue #2349**（Update css-select to v7）仍为 open；**PR #2357**（`fix: upgrade css-select to v7 and css-what to v8.1`，2026-12-14 创建、2026-12-29 更新）仍为 open、`merged: false`、`mergeable_state: clean`。PR 作者声明已在 svgo fork 上通过 lint/typecheck/spellcheck、Node 20/22/24（Ubuntu+Windows）单测、bundle 测试与回归；svgo 维护者尚未合并/发布。npm 上 `svgo` 最新仍为 `4.1.0`，依赖声明仍为 `css-select ^6.0.0` / `css-what ^7.0.0`。【已验证（GitHub API + npm registry）】
- **独立验证（在仓库外临时目录解出 `3dfb461` 的完整副本后执行）**：

| 检查 | 结果 |
| --- | --- |
| `npm ci --no-audit --no-fund` | 成功，added 277 packages |
| `npm ls svgo css-select css-what domutils` | 解析干净；无 invalid；见上 |
| `npm audit --json` | `{critical:0, high:0, moderate:0, low:0, total:0}`（另用分支 `package-lock.json` + `--package-lock-only` 独立复核同为 0） |
| `npm test` | 18/18 通过（5 suite；该分支基于 `d875fc4`，尚无 4D 的 7 个新测试） |
| `npm run typecheck` | 44 文件，0 errors / 0 warnings / 0 hints |
| `npm run build` | 64 页构建成功；Pagefind 2 语言 / 62 页 / 6,943 词 |
| `node scripts/check-dist-smoke.mjs` | 64 页 / 3,277 引用 / 17/17 HTTP 200 / 0 错误（旧版冒烟脚本） |
| `svgo.optimize()`（`multipass: true` + `preset-default`） | 22/22 个 `public/**/*.svg` 全部成功（含 70 KB 贡献者图、26 个图表/截图 SVG）；输出非空且无异常 |
| 嵌套选择器合成用例（`inlineStyles` + `minifyStyles` + `convertStyleToAttrs`） | 成功：`.a > path[fill="#000"]` 与 `g:is(.x,.y) > rect:not(.skip)` 均被正确内联/转换；`rect` 被重命名为 `path` 后带 `stroke`，`.skip` 未被命中（脚本中一项基于 `rect` 标签名的断言为 false 是测试写法问题，实际输出证明两个选择器均生效） |
| 高置信度不足项 | 仅覆盖预设与少量选择器；未穷举 css-select 7/css-what 8 全部语法（如 `:lang()`、`nth-* of`、`:enabled` 新语义、带命名空间/转义的极端选择器）；`svgo` 对 css-select 的 API 约定未被上游正式承诺（PR 尚未合并）；当前 Astro 构建未启用 svgo，因此 Astro 集成路径未被“构建”覆盖，只有直接 `svgo.optimize()` 覆盖 |

- 结论：**“测试通过”成立**（从依赖解析、审计、单测、类型、构建、冒烟到直接优化器调用均已独立复现）；**“安全性得到充分证明”不成立**，因为 overrides 跨越了上游声明的主版本范围、覆盖了未经上游发布验证的代码组合，且测试并非穷举。它消除了**已知公告**，但不是长期兼容性的证明。

### E.3 是否适合长期维护

**不适合作为长期方案**，但适合作为**短期、可回滚、范围受控的缓解**：

- 优点：override 作用域很小（仅 svgo 子树）；lockfile 改动仅 8 个包版本（+1 新增/1 删除），不新增无关依赖；CI Node 版本满足新引擎要求；消除了当前唯一的 2 High + 3 Moderate 传递链；与上游 PR #2357 的方向一致。
- 缺点/长期风险：
  1. svgo 声明 `css-select ^6` / `css-what ^7`，overrides 强制 `7.x` / `8.1`，属“越界依赖”，未来任何 svgo 小版本或 Astro 使用方式变化都可能与 override 组合不兼容，且 npm 不会给出警告；安全修复后需人工记得移除。
  2. 若后续 Astro 启用 SVG 优化组件或网站改用 `astro:assets` 处理 SVG，svgo 才会真正进入构建/产物路径；到那时需要真实集成测试与视觉回归。
  3. 新依赖树要求 Node ≥20.19（本项目满足，但若降低 Node 下限或用户使用旧 Node 会出问题）。
  4. 维护责任：需要明确移除条件（上游发布 `svgo` 含 `css-select@^7`/`css-what@^8.1` 后尽快升级并删除 overrides）并记录 ADR/变更记录。
- 与“不改动 main”的策略一致：Phase 4D 将 overrides 保持在独立 spike 分支，main 不携带未经验证的依赖强制。该做法符合【历史报告】所述的安全决策，**本次不改变该状态**。

### E.4 是否建议合并（明确结论）

**建议：现在不合并 `spike/svgo-overrides-test`；优先等待上游 svgo 发布修复（PR #2357 合并并发布新版本后升级 `astro`/`svgo` 依赖）；在 Phase 6 部署前重新评估。**

- 依据：
  1. 当前 `main` 上 5 条告警全部是构建期工具链告警，且当前构建未调用 svgo；网站无服务端运行时，部署产物（静态 HTML/CSS/JS/Pagefind）不含 svgo 代码。因此**不存在迫使立即合并的运行时风险**。
  2. 上游已有人提交方向完全一致的 PR #2357（且测试覆盖更完整，含 Node 16/18 的 CJS bundle 兼容处理）；等待官方发布是更低维护成本的路径。若上游在 Phase 5 期间发布，直接升级即可，无需 override。
  3. 现在合并会提前承担“越界主版本 + 人工维护 overrides”的成本，而收益只是让 `npm audit` 提前显示 0；在未部署、未建仓的阶段收益有限。
- **例外/备选（若用户决定在 Phase 6 前必须达成 0 High/0 Moderate 且上游未发布）**：
  - 可合并该分支作为**受控临时缓解**，但合并前须：
    1. 记录 ADR（或修订 ADR-001 的 Conditions for Re-evaluation 并追加安全说明）：说明 overrides 的原因、范围、验证证据、风险与移除条件；
    2. 同步更新 `audit/dependency-security-audit.md` 与 `audit/phase-4d-audit.md` 中的“未合并”状态（需获批准）；
    3. 合并后在 `main` 上完整重跑当前全部测试（25 用例，而不仅是分支的 18 用例）、治理/守卫/压力、类型检查、构建、冒烟；分支当前落后 main 2 个提交且包含旧版测试集；
    4. 增加/保留一个在 CI 中实际调用 `svgo.optimize()` 的回归测试（否则构建不经过 svgo，兼容性无 CI 保护）；
    5. 设置移除条件：一旦上游 `svgo` 发布包含 `css-select@^7` 与 `css-what@^8.1` 的版本，升级并删除 overrides。
  - **若不做上述配套，则不应合并**；合并本身不是问题，无记录的长期 override 才是。
- 合并可行性参考：分支与 main 的改动文件重叠仅 `package.json`（main 改 scripts 区、分支在末尾追加 overrides），lockfile 仅在分支变化；只读 `git merge-tree` 未显示冲突标记，预计可干净合并（**未实际合并**，属【推测】）。

### E.5 其他安全/数据风险

1. **`releases.json` 快照口径漂移**（中）【已验证】：如 B.7 所述，仓库快照只含 3 条人为摘要，而同步脚本会写入 30 条完整 Release 正文（中英双语，最大约 6.1 万字符）。定时 workflow 首次运行将产生一次很大的 `src/data/releases.json` 提交，Changelog 渲染内容也会从“3 条摘要”变为“30 条完整发布说明”。这既涉及数据契约，也涉及“不自动改写已发布文本”的审核流程（同步脚本只写快照，不自动改文案，符合规则；但快照本身目前与上游文本不一致）。需用户在 Phase 5/6 前决定口径：保留人工摘要（需调整脚本/规则，不能既保留又让 workflow 覆盖）或采用完整同步文本（推荐，符合 SOURCE-OF-TRUTH 与 TRANSLATION-POLICY §2.5 的保真要求）。
2. **GitHub Actions 供应链卫生**（低–中）：`deploy-pages.yml` 顶层权限过宽（C.3 #5）；actions 按 tag 而非 commit SHA（C.3 #6）；`sync-releases.yml` 具备 `contents: write` 并在 push 后可能触发部署链路——这是规范允许的“调度同步直接提交快照”模式，但需确认仓库分支保护策略与 `GITHUB_TOKEN` 的最小权限；`ci.yml`/`deploy-pages.yml` 都监听 `push main`，存在重复运行（无害，但浪费额度）。
3. **Dependabot 未启用**（低，Phase 5 计划内）：`.github/dependabot.yml` 不存在，无法自动跟踪 npm/actions 更新；这与 SECURITY-POLICY §3 的 Phase 5 计划一致，但进入 Phase 5 时应补齐。
4. **未在远端验证**：3 个 workflow 从未在 GitHub 上运行；CI 的 `check-main-repo-boundary` 在 CI 环境中缺少 `../dsh-config-manager` 时会跳过主仓库干净性检查（只扫描脚本/workflow 中的禁止写入模式），这是该脚本设计行为（检查 `fs.existsSync(path.join(mainRepo, '.git'))`），不是绕过；但意味着“主仓库边界”在 CI 中仅做静态模式检查。若未来建仓，建议在 CI 中明确记录“sibling main repo absent → skip”，避免误以为做了完整检查。【已验证（源码）/ 尚未验证（CI 运行）】
5. **`check-dist-smoke.mjs` 只覆盖站内引用**：不校验外链可达性（G8 的 Phase 5 部分）；`robots.txt`/sitemap 仅校验存在性，未校验搜索引擎实际抓取。外链检查、性能与无障碍均属 Phase 5，不应在报告中宣称已完成。【已验证】

---

## F. 后续开发建议

### F.1 Phase 5 准备情况

**Phase 5 目标（用户给定，不得擅自启动）**：Playwright 浏览器 E2E、多视口响应式（375/768/1024/1440）、导航与交互、键盘操作、axe-core 无障碍审计、WCAG 2.1 AA、外部链接检查、页面性能、SEO 检查、部署前安全与质量审计。**用户尚未批准 Phase 5，本次未开始任何实现。**

| 准备项 | 现状 | 缺口/备注 |
| --- | --- | --- |
| 现有质量基线 | 治理/守卫/压力/单测/类型/构建/冒烟全绿 | 可作为 Phase 5 起点 |
| Playwright / `@axe-core/playwright` | 未安装、无配置、无 E2E 测试 | 需用户批准新增 devDependencies（A5 / 技术决策 §3）；需确定浏览器安装/CI 方案与 Node 24 兼容性；目前无 ADR，可按“测试工具”处理但需 PR 说明与批准 |
| 多视口/响应式 | 规范与设计已定义四档视口与零溢出不变式 | 尚无真实浏览器断言；需 Playwright 项目/视口矩阵 |
| 键盘/交互/主题/语言/搜索 | 已有单测覆盖搜索状态机、主题解析、路由；`SearchModal`、`Tabs`、`Dropdown`、`Dialog` 逻辑存在 | 缺少真实浏览器端到端与焦点管理验证；Phase 5 范围 |
| axe-core / WCAG 2.1 AA | 设计规范与 token 已按 AA 对比度设计；`check-design-tokens` 仅检查原始颜色 | 无自动化无障碍扫描；需在明暗主题与核心页面运行 axe |
| 外部链接检查 | 无外链检查；`check-dist-smoke` 只查站内引用与 21 个本地 HTTP 路由 | 需新增外链检查（脚本或 lychee/htmltest，技术决策 §2 写明 Phase 5 决定）；注意 GitHub API 速率限制与可豁免清单 |
| 性能测试 | 无 | 需确定指标（Lighthouse/自定阈值）与范围；静态站点已近零 JS，但仍需基线 |
| 部署前安全/质量审计 | `npm audit` 当前 5 项；SVGO 分支未合并；无远端 | 部署前须处理/书面豁免审计项、决定 overrides、执行完整 CI 与 smoke；Phase 6 才建仓部署 |
| Lint（G3） | 无 lint 配置/脚本 | 规范要求但 Phase 4 已完成；建议在 Phase 5 前或 Phase 5 早期补齐，或明确变更规格（走 CHANGE-POLICY） |
| Dependabot / README / 文档漂移 | 缺 `.github/dependabot.yml`、`README.md`；多份规范名称过时 | 建议在 Phase 5 中一并通过 PR 修正（走 CHANGE-POLICY；本次未动） |

### F.2 当前阻塞问题

- **阻塞 Phase 5 启动**：无技术阻塞；**仅有授权阻塞**——用户尚未批准 Phase 5，且新增 Playwright/axe 依赖需用户同意。
- **阻塞 Phase 6 部署/建仓**：① 用户明确批准；② GitHub 仓库 `xiajiajun516/dsh-config-manager-website` 尚不存在、本地无 remote；③ 需决定 `releases.json` 快照口径并在部署前执行/确认同步；④ 需决定 SVGO override 与 Phase 6 的“零 Critical/High”安全门槛；⑤ 需确认 GitHub Pages 设置、分支保护与权限。**当前无法、也不得执行部署。**
- **不阻塞但需尽早处理**：G3 lint 缺失；README 缺失；文档命名漂移；workflow 最小权限/action SHA；`check:all` 与 CI 口径不一致。

### F.3 需要用户决定的事项

1. **SVGO 分支**：现在合并（需按 E.4 的配套要求）还是等待上游 `svg/svgo` PR #2357 发布后升级？我的建议：等待上游；Phase 6 前复核。
2. **Phase 5 授权**：是否批准开始 Phase 5（Playwright + 多视口 + 键盘/交互 + axe + 外链 + 性能 + SEO + 部署前审计）？
3. **Release 快照口径**：`releases.json` 采用同步脚本的“30 条完整 GitHub Release 正文”，还是保留 3 条人工摘要？如采用前者，是否允许在 Phase 5/6 前由 DSH 运行 `npm run sync:github` 并提交快照更新？
4. **新依赖批准**：是否批准为 Phase 5 加入 `@playwright/test`、`@axe-core/playwright`（devDependencies）以及是否要求先加 ADR？是否允许下载 Playwright 浏览器用于本地/CI 测试？
5. **Phase 6 授权与流程**：是否授权创建/关联 GitHub 仓库、配置 Pages、首次 push 与部署？在此之前是否需要我先整理 `README.md`、修正文档漂移与 workflow 权限（需另行批准写入）。
6. **主仓库配合**：当前无需主仓库配合；网站内容继续锁定 `v0.20.0`。若主仓库发布 `v0.21.0` 后再同步，需走发布检查清单（bump `lastVerified`、双语同步）。

### F.4 建议的开发顺序（获批后）

1. 用户审阅本报告并完成 F.3 决策（SVGO、快照口径、Phase 5 授权、新依赖、Phase 6）。
2. 若批准 Phase 5：
   a. 先修文档/配置级漂移（README、`deploy.yml`→`deploy-pages.yml`、FeatureLayout、守卫脚本名、G3 缺口的规格或实现、`check:all` 口径）——遵循 CHANGE-POLICY，补 ADR（如涉及规范）。
   b. 加入 Playwright + axe（获批准的 devDependencies），建立多视口/E2E/无障碍/键盘/主题/语言/搜索测试，运行于真实 `/dsh-config-manager-website/` 子路径。
   c. 增加外链检查与性能基线；将新门禁接入 CI（G8/G9）并更新 QUALITY-STANDARDS 状态。
   d. 在 `main` 上决定并执行 SVGO 方案（上游升级优先；若仍用 overrides，按 E.4 记录与验证）。
   e. 执行 Release 快照同步（按决策 3），重跑全套治理/单测/构建/冒烟。
3. 部署前安全与质量审计（Phase 6 前置）：确认零 Critical、High 处理/豁免记录、所有门禁真实通过、workflow 权限最小化、依赖与快照一致。
4. 获用户批准后执行 Phase 6：建仓/remote/Pages、首推、观察首次 CI/Deploy、验证线上 URL 200、子路径、404、sitemap、OG、搜索索引。
5. 在未获批准前，**停留在审计完成状态**；不自动进入 Phase 5/6，不合并任何分支。

---

## G. 接管结论

| # | 问题 | 结论 | 标签 |
| --- | --- | --- | --- |
| 1 | 是否已经完整理解项目？ | **是（核心范围）**：已独立核实 Git 状态、技术栈、目录与路由、组件/设计系统、双语机制、数据来源、构建/部署配置、治理规则、Phase 4A–4D 交付物与安全现状。**不足**：Phase 0–3 的历史审计报告（project-audit、feature-matrix、documentation-audit、technical-findings、governance-*）仅确认存在与关键结论，未逐行复核其内容；个别设计参考文档（DESIGN-IMPLEMENTATION、COMPONENT-CONTRACTS、INFORMATION-ARCHITECTURE 全文）未逐行阅读；因此“完整理解”指项目当前状态与交接所需范围，不声称对全部历史文档逐字复核。 | 【已验证（范围）/ 尚未验证（未逐行复核的历史细节）】 |
| 2 | 是否发现交接信息与实际状态不一致？ | **是，均为可解释/非阻塞差异**：① Sitemap 实际 65 个 `<loc>`（64 本地化 + 根）而非“64 个 URL”；② “Governance 8/8”实际是 8 守卫，`check-governance` 为 7/7；③ `README.md` 缺失；④ 多份规范引用 `deploy.yml`/`FeatureLayout`/旧脚本名/`needs: verify`；⑤ `deploy-pages.yml` 顶层权限过宽、actions 未固定 SHA；⑥ `releases.json` 快照与同步脚本输出不一致；⑦ 无 remote、GitHub 网站仓库 404；⑧ 主仓库 HEAD 已由外部推进（历史报告记录 bf9b81e/57dd5daa，现 d83f5e33）。 **无**发现 HEAD/分支/干净工作区/66 页/25 测试/36 压力/8 守卫等基线与报告不符。 | 【已验证】 |
| 3 | 是否存在未完成的历史工作？ | **是**：`spike/svgo-overrides-test` 未合并（有意保持）；Phase 5（G8 外链、G9 Playwright/axe、性能、发布前审计）未开始；G3 lint 未实现；Dependabot、README 缺失；`releases.json` 同步口径未决；workflow 从未在远端运行；Phase 6 建仓/部署未开始。**无**发现被中断或遗忘在分支上的其他开发工作（无 stash、无未提交改动、无其他未合并分支）。 | 【已验证】 |
| 4 | 是否存在必须优先解决的安全问题？ | **不存在需要立即处置的 Critical/运行时安全问题**：当前 `npm audit` 无 Critical，2 High + 3 Moderate 全部为构建期 `svgo` 传递链，且当前构建未启用/调用 svgo。**但** Phase 6 部署前必须处理该链（上游升级或经批准的 overrides 临时缓解）并记录；另需修正 workflow 最小权限/动作固定等低级别供应链卫生项。 | 【已验证（审计/构建路径） / 推测（风险优先级判断）】 |
| 5 | 是否可以安全地由 DSH 继续维护项目？ | **可以**：工作区干净、远端无冲突、完整质量基线全绿、治理体系健全且与实现基本一致、主仓库只读边界保持；主要风险与差异均有清晰记录与处理路径。建议在 F.3 决策后按 F.4 顺序推进，不直接合并 SVGO 分支、不进入 Phase 5/6。 | 【已验证（当前状态）/ 判断（接管可行性）】 |

**声明**：本报告为只读接管审计的最终交付物，已完成即停止。本次没有合并 `spike/svgo-overrides-test`，没有开始 Phase 5，没有对项目源码或依赖做任何修改。等待用户审阅并明确批准后再进行后续操作。

---

## 附录：本次验证命令与结果摘要（可复现）

| 命令/操作 | 结果 |
| --- | --- |
| `git status --porcelain=v1 -b` / `git branch -vv` / `git branch --merged main` / `git branch --no-merged main` / `git stash list` / `git remote -v` / `git tag -l` / `git log --oneline --decorate -20` | 分支/HEAD/合并关系/无 stash/无 tag/无 remote 如 A.1/A.2 所述；工作区干净 |
| `git rev-list --left-right --count main...spike/svgo-overrides-test` | `2 1`（main 领先 2，svgo 领先 1；base `d875fc4`） |
| `git -C ../dsh-config-manager status --short` / `git log -5` / `describe --tags` | 主仓库干净；HEAD `d83f5e33`；`v0.20.0-26-gd83f5e33`（只读） |
| `node scripts/check-governance.mjs` | 7/7；56 必需文件；242 链接；0 错误 |
| `npm run check:guards` | 8/8 PASS；boundary 报告 6 条 baseline note |
| `npm run check:stress` | 36/36 PASS |
| `npm test` | 25/25 PASS，6 suites（约 337 ms） |
| `npm run typecheck` | 46 文件；0 errors / 0 warnings / 0 hints |
| `npx astro build --outDir <仓库外同盘临时目录>` + `npx pagefind --site <临时目录>` | 66 页，1.42s；Pagefind 2 语言/64 页/7,103 词；与现有 `dist/` 191 文件逐字节一致（临时目录第 192 个文件为本次对比脚本） |
| `node scripts/check-dist-smoke.mjs`（现有 dist） | HTML 66/66；Sitemap 本地化 64/64；本地引用 3,335；HTTP 200 21/21；Errors 0 |
| `npm audit --json`（main） | `{critical:0, high:2, moderate:3, low:0, total:5}`（详表见 E.1） |
| `npm ls svgo css-select css-what domutils --all` | `astro@7.5.4 → svgo@4.1.0 → css-select@6.0.0 → css-what@7.0.0 + domutils@3.2.2` |
| 仓库外临时副本（`git archive 3dfb461`）执行 `npm ci`、`npm audit`、`npm ls`、`npm test`、`npm run typecheck`、`npm run build`、`node scripts/check-dist-smoke.mjs`、`svgo.optimize()` 验证脚本 | 全部成功：audit 0；tests 18/18；typecheck 44 文件 0/0/0；build 64 页；smoke 64 页/3,277/17；22/22 SVG 优化通过；嵌套选择器合成用例通过（详见 E.2） |
| `node scripts/sync-github-data.mjs --dry-run` | 退出 0；`githubUpdated=false, releasesUpdated=true`；未写文件 |
| GitHub 公开 API（只读）：repo、releases、website repo、user repos | 主仓库 stars 469/forks 31、最新 release `v0.20.0`（与快照一致）；releases 列表 30 条（快照 3 条）；网站仓库与 Pages 404；用户仓库列表无网站仓库 |
| `git show 3dfb461:package.json` / lockfile diff / `git diff --stat main...spike/svgo-overrides-test` | 仅 `package.json`(+9) 与 `package-lock.json`(+89/−52)；8 个包改版 + entities 4.5→9；375 条目不变 |
| `git merge-tree d875fc4 main spike/svgo-overrides-test`（旧式只读） | 输出 `merged`、`changed in both`，无冲突标记（未实际合并） |

> 临时目录（`%TEMP%\dsh-handover-svgo-*`、`%TEMP%\dsh-handover-branch-*`、`D:\Projects\personal\.dsh-handover-build-*`）已全部清理。未对 `dist/`、`node_modules/`、`package.json`、`package-lock.json`、主仓库执行任何写入；`.astro/` 下的类型/构建缓存由只读检查重新生成（已被 `.gitignore` 忽略）。
