---
title: "安装指南"
description: "在 DSH 界面、DSH CLI 或全局离线救援 CLI 中安装 DSH Config Manager 并验证兼容性。"
lang: "zh-cn"
section: "docs"
order: 20
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "README.zh-CN.md, package.json, docs/contracts/compat-matrix.md"
sourceHash: "v0.20.0"
---

选择适合你场景的安装方式。插件本体运行在 DSH 宿主内，离线救援 CLI 可独立安装于任何终端。

## 环境要求

| 组件 | 支持范围 | 备注 |
| --- | --- | --- |
| **DeepSeek Harness（DSH）** | `>=0.1.0-rc.6 <0.5.0-0` | 已实测至 `0.4.0-alpha.1` 加载、路由与客户端产物 |
| **Node.js** | `^22.19.0 \|\| >=24.0.0` | DSH `0.4.0-alpha.1` 自身要求 `^24.22.3 \|\| >=26.13.1` |

## 方式一：DSH 界面安装（推荐）

1. 打开 DSH，点击左侧边栏 **插件**。
2. 点击 **添加插件**，输入 `dsh-config-manager`。
3. 等待安装完成后 **重启 DSH**。

## 方式二：DSH CLI 安装

```bash
dsh plugin --profile web add dsh-config-manager@latest
```

安装完成后同样需要 **重启 DSH**，随后可在 **设置 → 备份与迁移** 中打开插件界面。

## 方式三：安装独立离线救援 CLI

当你需要使用 `dcm web`、`dcm snapshots`、`dcm verify`、`dcm doctor` 或在 DSH 崩溃时救急：

```bash
npm install -g dsh-config-manager@latest --omit=peer
```

验证安装：

```bash
dcm help
```

> 离线 CLI 不依赖任何 `@deepseek-ai/*` 运行时包，仅依赖 `js-yaml`。

## 升级与重启提示

- 更新插件后务必重启 DSH 宿主；运行中的宿主不会热加载新插件目录。
- 桌面端 `desktop` 档案由 Electron 应用独占管理，如需升级请通过桌面端内置插件面板操作。
