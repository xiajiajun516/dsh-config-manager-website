---
title: "测试与质量门禁"
description: "了解主仓库 906 个测试文件（901 个 TS + 5 个集成测试）、类型检查、check:all 全量门禁与三平台 CI 矩阵。"
lang: "zh-cn"
section: "developers"
order: 80
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "package.json, .github/workflows/ci.yml, audit/project-audit.md"
sourceHash: "v0.20.0"
---

基于 `xiajiajun516/dsh-config-manager@v0.20.0`（`git ls-tree -r v0.20.0`，`2026-12-29`）实测：主仓库共有 **919 个非测试 `.ts`/`.tsx` 源码文件**（含 3 个 `.d.ts`，另含 22 个 `.css` 文件）和 **906 个测试文件**（`src/` 下 `733` 个 + `tests/` 下 `168` 个 = `901` 个 TypeScript 测试文件，另加 `integrations/` 下 `5` 个 `*.test.mjs`）。

> **口径说明**：以上均为**文件数**，不等同于**测试用例数**。单个 `test()` / `it()` 测试用例分布在这 906 个测试文件内，通过零依赖分片 `node --test` 运行器（`scripts/run-tests.mjs`）执行。

## 核心测试命令

```bash
npm test                  # 全量套件（注意 Windows 上必须使用系统 TEMP）
npm run smoke             # 核心引擎冒烟（src/core/smoke.test.ts）
npm run typecheck         # 源码类型检查
npm run typecheck:tests   # 测试集类型检查（config/tsconfig.tests.json）
```

## 全量门禁（`npm run check:all`）

| 门禁 | 工具 / 范围 |
| --- | --- |
| `check:shape` | 仓库目录形状守卫（`scripts/repo-shape.mjs`） |
| `check:architecture` | `dependency-cruiser` 分层依赖 + `knip` 死代码棘轮 |
| `check:docs` | `markdownlint-cli2`、路径、计划、skills、CHANGELOG、能力地图、版本、AGENTS 预算、prose 去重 |
| `check:css` | CSS 结构、Token、字号尺度、布局属性限定、i18n 硬编码与孤立 CSS 检查 |
| `check:layout` | 布局静态守卫（`scripts/check-layout.mjs --fail`） |
| `typecheck` | `tsc --noEmit` |

改动 `src/client/` 后须先 `npm run build`，再执行 `node --test src/client/bundle-selfcontained.test.ts` 验证浏览器产物自包含。

## 三平台 CI 矩阵

`.github/workflows/ci.yml`（最小权限 `contents: read`）在 `ubuntu-latest`、`windows-latest` 与 `macos-latest`（`experimental: true` 观察期）并行执行共享校验阶梯 `.github/actions/verify`。
