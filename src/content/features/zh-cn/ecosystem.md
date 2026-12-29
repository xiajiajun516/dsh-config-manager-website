---
title: "档案、配置市场、空间与 Agent 工具"
description: "统一管理独立 DSH Profiles、浏览与发布社区配置、精细清理插件磁盘空间，以及面向会话的 9 个模型工具。"
lang: "zh-cn"
section: "features"
order: 60
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/profiles/, src/market/, docs/contracts/disk-delete-api-v1.md, src/core/model-tools.ts"
sourceHash: "v0.20.0"
---

除核心备份、迁移与同步外，DSH Config Manager 还提供环境治理与自动化协作所需的四组配套能力。

## 档案管理（Profiles）

入口位于 **环境 → 档案**（`src/profiles/`，共 8 个模块）：

- 直接读写 `$DSH_HOME/profiles/<name>`：支持列表、官方模板新建、复制、重命名与物理删除。
- 支持 **启动 / 停止独立 Web 实例**，内置心跳防重避免重复拉起。
- **限制**：`desktop` 是 Electron 桌面端保留档案，改名/删除/启动操作会以 `managedProfile` 明确拒绝。

## 配置市场（Marketplace）

从 **产物库底栏**（**逛市场 / 发布到市场**）或 `⌘K` 进入（`src/market/`）：

- 浏览官方与社区共享配置，恒展示供应链风险警示与匿名 GitHub Star 数。
- 导入前展示影响预览与逐项内容勾选；支持通过 GitHub 设备流登录并自动提收录 PR。

## 空间占用与删除（Space）

入口位于 **环境 → 空间**（契约 `docs/contracts/disk-delete-api-v1.md`）：

- 按 14 区白名单统一列出插件占用（回滚点、导出副本、同步工作副本与可重建缓存）。
- 支持一键勾选可重建缓存，所有删除操作均走预览 `planId` 与二次确认（运行中环境锁不可删）。

## Agent 模型工具（9 个）

主仓库 `src/core/model-tools.ts` 自动向 DSH 会话注册 **9 个**工具（上游 README 中仍为旧的 5 个描述）：

- 只读：`config_list_snapshots`、`config_sync_pull`、`config_sync_preview`、`config_import_plan`
- 写入（三段式 `planId` 锁内校验）：`config_backup`、`config_restore`、`config_sync_push`、`config_sync_apply`、`config_import_apply`

## 安全边界

- Agent 工具永久拒绝 `includeSecrets: true`，且永久剔除 `sessions` 同步。
- 删除快照、磁盘清理、档案启停、市场发布与解除 SAFE MODE 均不对 Agent 开放。

## 相关文档

- [Agent 模型工具（9 个）](/dsh-config-manager-website/zh-cn/developers/agent-tools/)
- [插件数据集成（dsh.dataDirs）](/dsh-config-manager-website/zh-cn/developers/extensions-and-plugins/)
