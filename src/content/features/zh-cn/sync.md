---
title: "远程同步 2.0 与冲突工作台"
description: "支持 Git（含多托管方预设）、WebDAV、S3 兼容与 Gist 四条同步通道，内置三方冲突工作台与可撤销账本。"
lang: "zh-cn"
section: "features"
order: 40
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/sync/, src/routes/sync-v2.ts, docs/known-issues/known-limits.md, CHANGELOG.md"
sourceHash: "v0.20.0"
---

远程同步用于在多台设备之间持续保持 DSH 配置一致。Sync 2.0 为 Git、WebDAV 与 S3 兼容通道提供统一的 `objects/` 命名空间与安全合并语义。

## 适用场景

- 办公室与家庭电脑之间同步设置、模型列表、插件清单、Skills 与提示词。
- 通过私有 Git 仓库（GitHub、GitCode、Gitee、GitLab、Bitbucket、CNB）保留完整历史记录。
- 在企业或自托管环境下使用 WebDAV（坚果云 / Nextcloud / 群晖等）或 S3 兼容对象存储。

## 四条同步通道概览

| 通道 | 命名空间与特性 | 凭据边界 |
| --- | --- | --- |
| **Git 私有仓库** | Sync 2.0 `objects/`，v0.20.0 新增 5 个托管方预设与私有仓选择器（`#261`），非快进冲突保护，支持 partial clone（`git >= 2.19`） | 只存 DSH 凭据库；Sync v2 不搬运凭据 |
| **WebDAV** | Sync 2.0 `objects/`，基于 ETag 的 `If-Match` / `If-None-Match` 条件写（无 ETag 时退化无条件写） | 只存 DSH 凭据库；Sync v2 不搬运凭据 |
| **对象存储（S3）** | Sync 2.0 `objects/`，兼容 AWS S3、阿里云 OSS（`x-oss-forbid-overwrite`）、腾讯云 COS、MinIO、七牛 Kodo | 只存 DSH 凭据库；Sync v2 不搬运凭据 |
| **GitHub Gist** | 旧版 v1 轻量通道（无 blob 外置，无条件请求头） | 可选携带密文 `~/.dsh/.credentials.yaml` |

## 冲突工作台、撤销账本与自动同步

- **三方冲突工作台**：基于本地 `ancestorId` 与分区哈希执行三方合并，无共同祖先时拒绝猜测；支持搜索、筛选、证据查看及逐项/批量裁决（本机为准 / 远端为准 / 两边都删）。
- **可撤销的同步操作**：撤销账本提供 `list` / `detail` / `diff` / `preview` / `apply` 三段式流程（带 `planId` 与 HTTP 409 `plan-changed` 保护），自动跳过已被人工继续修改的 `moved-on` 文件。
- **自动同步调度器**：按通道独立配置（`schemaVersion: 2`），启动后延迟 2 分钟执行，结合本地文件监听与 5 分钟远端轮询；**自动同步恒不携带凭据与 `manual` 档分区**。

## 已知限制与部分实现边界

- **部分实现界面**：冲突工作台与撤销账本已上线；但 Sync 2.0 独立的 **`diff` 预览界面与单对象 `restore` 独立界面仍属 `Partial`**（后端端点已活，详见上游 `known-limits.md` §31）。
- **单对象 `64 MiB` 上限**：Sync 2.0 当前单对象上限 `64 MiB`（超限 fail-closed 报错）；流式传输仍处于 `Planned` 规划中，尚未发布。
- **云端点实测边界**：S3/OSS/COS/MinIO/Kodo 在仓库 CI 中基于契约/Mock 测试，未连接真实云凭据做端到端 CI 验证（`known-gaps.md` `G-31`）。
- **Gist 端点限制**：GitHub Gist 拒绝任何条件请求头（400），且不适合大体积 `sessions` 分区。

## 相关文档

- [四通道远程同步指南](/dsh-config-manager-website/zh-cn/docs/sync-guide/)
- [故障排查](/dsh-config-manager-website/zh-cn/docs/troubleshooting/)
