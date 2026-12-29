---
title: "贡献指南"
description: "通过规范分支、PR 门禁、双语 Issue 模板与 Keep a Changelog 条目参与 DSH Config Manager 贡献。"
lang: "zh-cn"
section: "developers"
order: 40
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "docs/contributing/pr-workflow.md, CHANGELOG.md, .github/workflows/ci.yml"
sourceHash: "v0.20.0"
---

欢迎通过代码、文档、测试、Bug 报告与功能建议参与共建。

## 提交 Issue 与讨论

- **提问与交流**：使用 [GitHub Discussions ↗](https://github.com/xiajiajun516/dsh-config-manager/discussions)。
- **Bug / UI / 功能建议**：使用仓库内置的中英文 Issue 表单（`bug_report`、`ui_bug`、`feature_request`）。
- **安全漏洞**：请务必走 [私密安全公告 ↗](https://github.com/xiajiajun516/dsh-config-manager/security/advisories/new)，切勿公开 PoC 或日志中的密钥。

## Pull Request 流程

1. 从 `main` 切出符合仓库分支命名守卫（`scripts/check-branch-name.mjs`）的分支。
2. 保持改动精准聚焦，不顺手修改无关模块。
3. 为业务核心、状态流转与边界异常补充 `node --test` 单测。
4. 用户可见的新增、变更或修复，在 `CHANGELOG.md` 顶部的 `## [Unreleased]` 下补充 **中英双语一行条目**。
5. 提交前在本地跑通：

```bash
npm run check:all
npm test
npm run build
```

6. 若修改了 `src/client/`，务必在构建后执行：

```bash
node --test src/client/bundle-selfcontained.test.ts
```

## CI 门禁说明

主仓库 `.github/workflows/ci.yml` 在 `ubuntu-latest`、`windows-latest` 与 `macos-latest`（观察期）三平台上执行同一套校验阶梯（`.github/actions/verify`），合并进 `main` 前需保持 CI 全绿。
