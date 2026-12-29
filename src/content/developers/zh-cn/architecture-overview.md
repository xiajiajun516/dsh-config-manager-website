---
title: "架构总览"
description: "了解 DSH Config Manager 的宿主/客户端双面架构、分层依赖边界、路由围栏与 9 个 Agent 模型工具。"
lang: "zh-cn"
section: "developers"
order: 10
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "docs/architecture/core.md, src/core/model-tools.ts, src/routes/kit.ts"
sourceHash: "v0.20.0"
---

DSH Config Manager 采用「单一 npm 包、双面运行（Host + Web Client）加独立离线 CLI」架构，核心业务与安全不变量与 UI 框架彻底解耦。

## 运行形态

| 运行面 | 入口 | 职责 |
| --- | --- | --- |
| **Host（宿主插件）** | `src/index.ts` | 注册 Cordis 插件 `config-manager`，装配依赖、路由与定时调度器，注入 `settings` / `credentials` 并惰取可选服务。 |
| **Client（浏览器 UI）** | `src/client/index.ts` | 挂载 `settings.section` 设置面板与双语字典，通过 `/api/dsh-config-manager/*` 与宿主通信。 |
| **Offline CLI（救急工具）** | `src/cli/index.ts` | 提供 `dcm` / `dsh-config-manager` 11 条独立命令与 `127.0.0.1` 离线救急台，零 `@deepseek-ai/*` 运行时依赖。 |

## 单向分层依赖

```text
client/ ──► ui/, core/, schema/          (React 壳；禁 node: 与裸 fetch)
ui/     ──► core/, utils/, security/     (纯函数视图逻辑，Node 可单测)
routes/ ──► core/, adapters/, sync/      (薄壳路由；统一经 kit.endpoint() 围栏)
adapters/► core/, security/, utils/      (分区读写适配器)
core/   ──► schema/, utils/, security/   (核心引擎，不感知 React 或 HTTP)
```

上述依赖边界由主仓库 `config/dependency-cruiser.cjs` 持续检查。

## 安全认证边界（`kit.endpoint()`）

全部插件 HTTP 路由统一通过 `src/routes/kit.ts` 注册，执行访问面围栏、方法白名单与统一错误处理：

- 回环地址（`127.0.0.1` / `::1`）直接放行；非回环来源委托 DSH `connection.admit`（0.3+）或旧版 `requestRejection`，拿不到委托时退回严格回环。
- 远程与隧道场景建议优先使用 SSH 端口转发，勿将端口直接暴露到公网。

## Agent 模型工具（9 个）

主仓库 `src/core/model-tools.ts` 实际注册 **9 个**模型工具（注意：上游 README 仍停留在旧的 5 个描述）：

- `config_backup`、`config_list_snapshots`、`config_restore`
- `config_sync_push`、`config_sync_pull`、`config_sync_preview`、`config_sync_apply`
- `config_import_plan`、`config_import_apply`

所有写操作工具均强制三段式确认（预览返回 `planId` → 执行携带 `planId` → 锁内重算比对），且永久禁止上行凭据值或同步 `sessions` 分区。
