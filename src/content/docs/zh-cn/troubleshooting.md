---
title: "故障排查"
description: "排查安装、加密包解锁、桌面端档案、同步冲突、残留锁、会话格式版本与日志等级等常见问题。"
lang: "zh-cn"
section: "docs"
order: 120
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "docs/known-issues/known-limits.md, audit/technical-findings.md, CHANGELOG.md"
sourceHash: "v0.20.0"
---

以下问题均源自真实用户反馈与主仓库已验证记录。

## 导入插件或 MCP 后没有生效

运行中的 DSH 宿主不会热加载插件目录变更。**完全重启 DSH** 即可生效。

## 加密备份提示无法读取或要求输入密码

加密容器（DCA1）必须先输入导出时设置的密码解锁后，才能进入分析与预览路径。密码仅存内存、不可找回。

## `desktop` 档案无法启动、重命名或删除

`desktop` 是 Electron 桌面端独占保留档案，插件会按设计返回 `managedProfile` 拒绝操作。如需独立实验环境，请新建普通档案（例如 `work` 或 `lab`）。

## 同步被跳过或提示 `blocked` / `all-conflicted` / `all-unlanded`

- **`blocked`**：远端已推进到更新快照。先拉取/合并，不要盲目覆盖。
- **`all-conflicted`**：存在未裁决冲突分区，请在同步页 **冲突工作台** 完成裁决后再推送。
- **`all-unlanded`**：上一轮合并未完整落地，需重新合并至干净状态后再推送。

## 非 GitHub Git 仓库反复弹出系统凭据管理器弹窗

此问题已在 **`v0.20.0`（`#261`）** 修复：所有插件发起的 git 子进程已禁用交互提示与 GCM 弹窗，并为 Bitbucket（`x-token-auth`）和 CNB（`cnb`）自动使用平台认证用户名。请升级至 `v0.20.0` 及以上版本。

## 强杀 DSH 后提示环境锁占用

使用离线 CLI 确认旧进程已死亡后安全回收残留锁：

```bash
dcm recover-stale-lock
```

## 迁移后历史对话在目标机看不到

检查源机与目标机的 DSH 版本。会话日志格式为单向兼容，低版本会静默跳过高版本会话。升级目标机 DSH 后重新加载即可。

## `dsh web` 启动后控制台日志很少

插件默认日志级别为 `warn`。如需查看详细排查日志，启动 DSH 前设置环境变量：

```bash
DSH_CONFIG_MANAGER_LOG_LEVEL=info dsh web
```
