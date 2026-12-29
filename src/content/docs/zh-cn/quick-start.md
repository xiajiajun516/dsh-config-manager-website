---
title: "3 分钟快速上手"
description: "在 3 分钟内安装 DSH Config Manager，完成首次配置导出、Dry-Run 预览与安全导入。"
lang: "zh-cn"
section: "docs"
order: 30
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "README.zh-CN.md, package.json, src/cli/help.ts"
sourceHash: "v0.20.0"
---

本指南帮助首次使用者快速完成安装，并在不改动现有配置的前提下体验导出与安全导入流程。

## 前置条件

- Node.js `^22.19.0 || >=24.0.0`（注意：DSH `0.4.0-alpha.1` 自身要求 `^24.22.3 || >=26.13.1`）。
- DeepSeek Harness（DSH）`>=0.1.0-rc.6 <0.5.0-0`。

## 第一步：安装插件

### 方式一：DSH 界面安装（推荐）

打开 DSH 左侧边栏 **插件** → **添加插件** → 输入 `dsh-config-manager`，完成后重启 DSH。

### 方式二：DSH CLI 安装

```bash
dsh plugin --profile web add dsh-config-manager@latest
```

重启 DSH 后，在 **设置 → 备份与迁移** 中即可看到四个一级页面：**首页**、**产物库**、**同步** 和 **环境**。

## 第二步：在旧机器导出备份

1. 进入 **首页**，点击 **导出 ZIP**。
2. 保留推荐勾选的分区（覆盖设置、模型、插件、MCP、Skills、Agent 预设与工作区等 20 个分区中的可移植项）。
3. 如需迁移 API Key / Token，勾选 **导出密钥**（系统会自动联动 **scrypt + AES-256-GCM** 加密，密码仅存内存）。
4. 导出生成带 SHA-256 校验的 `dsh-config-<日期>-<id>.zip`。

## 第三步：在新机器预览并导入

1. 在目标机打开 **导入**，选择导出的 ZIP 包（加密包需先输入导出密码解锁）。
2. 查看零写入 **Dry-Run 预览** 与迁移咨询结论，按需执行批量路径前缀映射。
3. 对同名冲突逐项选择 **保留当前** 或 **使用备份**。
4. 确认执行：系统会先创建导入前安全快照，失败时自动回滚。
5. 若安装或更新了插件或 MCP，请重启 DSH 使其生效。

## 离线救援 CLI（可选）

当 DSH 无法启动时，可独立安装零 `@deepseek-ai/*` 依赖的命令行救急工具：

```bash
npm install -g dsh-config-manager@latest --omit=peer
dcm web
```

常用命令包括 `snapshots`、`restore`、`verify`、`doctor`、`backup`、`import`、`sessions`、`recover-stale-lock`、`reinstall` 与 `help`。
