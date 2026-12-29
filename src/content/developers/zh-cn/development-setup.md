---
title: "本地开发环境"
description: "配置 Node.js 22/24、安装依赖（--legacy-peer-deps）、构建宿主与客户端产物并在隔离环境中运行测试。"
lang: "zh-cn"
section: "developers"
order: 30
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "DEVELOPERS.md, docs/overview.md, package.json"
sourceHash: "v0.20.0"
---

以下为克隆并构建主仓库 `xiajiajun516/dsh-config-manager` 的已核实开发命令。

## 克隆与安装依赖

```bash
git clone https://github.com/xiajiajun516/dsh-config-manager.git
cd dsh-config-manager
npm install --legacy-peer-deps
```

> 必须携带 `--legacy-peer-deps`：部分 `@deepseek-ai/*` 核心包只在 `peerDependencies` 中声明且未发布至公共 npm registry，普通 `npm install` 会失败。

## 常用构建与检查命令

```bash
npm run typecheck         # 源码类型检查（src/**）
npm run typecheck:tests   # 测试集类型检查（tests/**）
npm run build             # tsc（宿主 lib/）+ tsdown（客户端 lib/client.js，内联 CSS Modules）
npm run bundle            # 仅重建客户端 bundle
npm run watch             # 监听模式增量构建客户端
npm test                  # 运行全部 node --test 测试
npm run smoke             # 运行核心冒烟测试（src/core/smoke.test.ts）
npm run check:all         # 串联形状、架构、文档、CSS、布局与类型检查
```

## Windows 本机环境提示

- **`npm run build`**：建议将构建期 `TEMP`/`TMP` 指向工作区内目录（如 `.tmp/buildtmp`），避免 dts 阶段遇到权限错误。
- **`npm test`**：**必须使用系统 `TEMP`**，不能沿用工作区内的重定向目录，否则测试生成的 slug 反解会受路径中的连字符影响。
- **客户端热重载**：宿主与客户端无热重载，改动 `src/client/` 后需先重新 `npm run build` 并重启 DSH 才能看到变化。
