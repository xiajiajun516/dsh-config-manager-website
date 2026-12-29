---
title: "发布与版本流程"
description: "了解从 CHANGELOG 收口、版本同步、Tag 推送到 npm Trusted Publishing（OIDC）与 GitHub Release 的完整自动化发版流水线。"
lang: "zh-cn"
section: "developers"
order: 90
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "DEVELOPERS.md, .github/workflows/publish.yml"
sourceHash: "v0.20.0"
---

主仓库采用全自动发版流水线（`.github/workflows/publish.yml`），通过 **npm Trusted Publishing（OIDC）** 发布，无需长期 npm Token。

## 发版步骤

1. **收口 `CHANGELOG.md`**（必须在打 Tag 之前提交）：

```bash
node .github/scripts/changelog-section.mjs release X.Y.Z
git add CHANGELOG.md
git commit -m "docs(changelog): X.Y.Z"
```

2. **同步版本号**（`package.json`、`src/index.ts` 的 `PLUGIN_VERSION` 与 `docs/contracts/compat-matrix.md` 顶部声明行）。
3. **提交并推送附注 Tag**：

```bash
git tag -a vX.Y.Z -m vX.Y.Z
git push origin main --tags
```

## CI 发布流水线门禁

`.github/workflows/publish.yml` 在触发后按严格顺序执行：

1. 共享校验阶梯（`.github/actions/verify`：install → typecheck → tests → guards → build → bundle check → `npm pack`）。
2. **Tag guard**：校验 Tag 严格匹配 `vX.Y.Z`（或预发布格式）且与 `package.json` 一致。
3. **Release notes guard**（在 `npm publish` 之前）：抽取双语 CHANGELOG 亮点、校验模板结构并 dry-run 渲染 `.github/release-notes-template.md`，任一步失败立即阻断发包。
4. **`npm publish --ignore-scripts --access public --provenance`**（OIDC）。
5. **创建 GitHub Release**：上传 `dist/dsh-config-manager-*.tgz` 附件与双语 Release 描述。
