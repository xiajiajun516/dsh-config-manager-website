---
title: "四通道远程同步指南"
description: "配置 Git、WebDAV、S3 兼容或 GitHub Gist 通道，理解分区准入档位、Sync 2.0 命名空间、冲突工作台与自动同步。"
lang: "zh-cn"
section: "docs"
order: 90
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/sync/, src/schema/section-registry.ts, docs/architecture/sync.md, CHANGELOG.md"
sourceHash: "v0.20.0"
---

进入 **同步** 页面即可看到四条独立通道卡。每条通道的分区选择、自动同步开关与凭据槽位均彼此隔离（`schemaVersion: 2`）。

## 四通道配置对比

| 通道 | 非密端点配置 | 凭据槽位（仅存 DSH 凭据库） | 特点与限制 |
| --- | --- | --- | --- |
| **Git 私有仓库** | `repoUrl`（支持 GitHub / GitCode / Gitee / GitLab / Bitbucket / CNB 预设） | `DSH_CONFIG_MANAGER_SYNC_TOKEN` | v0.20.0 支持多托管方私有仓选择器（`#261`），非快进冲突保护，可选 partial clone |
| **WebDAV** | `webdav.url` + `username` | `DSH_CONFIG_MANAGER_SYNC_WEBDAV_PASSWORD` | Sync 2.0 `objects/`，ETag `If-Match`/`If-None-Match` 条件写 |
| **对象存储（S3）** | endpoint / region / bucket / prefix / AccessKey ID | 通道独立 AccessKey Secret 槽位 | 支持 AWS S3 / 阿里云 OSS / 腾讯云 COS / MinIO / 七牛 Kodo |
| **GitHub Gist** | gist id / API 根 / 文件名前缀 | 通道独立 Gist token 槽位 | 旧版 v1；无 blob 外置，无条件头；可选携带密文 `~/.dsh/.credentials.yaml` |

## 分区准入档位（20 个分区）

- **默认可移植（`portable`）**：`settings`、`ui`、`providers`、`plugins`、`prompts`、`skills`、`agentPresets`、`agentInstructions`、`self`。
- **可选且允许自动同步（`auto`）**：`mcp`、`sharedAgents`。
- **仅手动显式勾选（`manual`）**：`workspaces`、`sessions`、`pluginData`、`pluginAssets`、`customData`（自动同步永不携带）。
- **不进入同步通道（`off`）**：`pluginFiles`、`credentialsStatus`、`secrets`、`attachments`。

## 冲突工作台与撤销账本

- 检测到未裁决冲突时，同步页打开三侧证据工作台，支持 **本机为准 / 远端为准 / 两边都删**。
- 最近已提交的同步事务可在 **可撤销的同步操作** 中查看差异并安全撤销（带 `planId` 与 HTTP 409 防漂移）。
- **边界说明**：Sync 2.0 单对象上限 `64 MiB`（流式支持尚在规划中）；独立的 `diff` 预览与单对象 `restore` 界面目前仍属部分实现。

## 代理支持

出站 `fetch()` 与 WebDAV 自动读取 `HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY`（设 `DSH_CONFIG_MANAGER_PROXY=off` 可强制直连）。
