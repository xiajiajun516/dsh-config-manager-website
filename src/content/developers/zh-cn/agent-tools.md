---
title: "Agent 模型工具（9 个）"
description: "详列主仓库 src/core/model-tools.ts 实际注册的全部 9 个模型工具、三段式 planId 确认机制与永久禁开清单。"
lang: "zh-cn"
section: "developers"
order: 60
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/core/model-tools.ts, docs/architecture/agent-tools.md"
sourceHash: "v0.20.0"
---

主仓库通过 `ctx.get('tools')` 惰性读取宿主工具服务，实际注册 **9 个**模型工具（注意：上游 README 仍停留在旧的 5 个描述）。

## 全部 9 个工具清单

| 工具名 | 读/写 | 作用与关键门禁 |
| --- | --- | --- |
| `config_backup` | 写 | 导出配置 ZIP 至导出目录；过写锁；硬编码 `includeSecrets: false`。 |
| `config_list_snapshots` | 只读 | 列出本地回滚快照；声明 `isConcurrencySafe: () => true`。 |
| `config_restore` | 写 | 预览/执行快照恢复；执行必须带预览返回的 `planId`，锁内重算比对。 |
| `config_sync_push` | 写 | 手动推送同步；传 `includeSecrets: true` 直接返回 `include-secrets-forbidden`；密码优先从 DSH 凭据槽读取。 |
| `config_sync_pull` | 只读 | 拉取差异预览（零写入）。 |
| `config_sync_preview` | 只读 | 三方合并预览并返回 `planId`；剔除 `sessions`；不下发三侧配置原文。 |
| `config_sync_apply` | 写 | 落地三方合并；必带 `planId`；锁内重算比对。 |
| `config_import_plan` | 只读 | 生成受控根内 ZIP 的导入计划（零写入）；加密归档返回 `encrypted-archive`。 |
| `config_import_apply` | 写 | 执行导入计划；必带 `confirm: true` 与 `planId`；不接受 `secretInputs` 或明文密码。 |

所有失败一律返回结构化 `{ ok: false, code, message, retryable, nextAction }`，而非裸异常。

## 三条硬安全边界

1. **凭据值永不上行**（`includeSecrets: false` 硬编码）。
2. **密码只从 DSH 凭据槽读取**（避免明文密码进入会话历史）。
3. **预览与执行同指纹**：内存句柄表 TTL 30 分钟、上限 8 条，绝不存储密码或明文配置。

## 永久不对 Agent 开放的能力

- 插件自更新执行（需用户在场判断重启时机）
- 磁盘清理、删除快照与删除备份文件
- `sessions` 内容上下行与会话导出
- 凭据明文分区
- 原生路径浏览、档案启停、市场发布与解除 SAFE MODE
