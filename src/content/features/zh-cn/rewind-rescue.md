---
title: "对话回退与离线救急台"
description: "按回合自动留点（↺ 回退分支与可选文件差异还原）、SAFE MODE 保护，以及零宿主依赖的 11 条离线 CLI 命令与本机救急台。"
lang: "zh-cn"
section: "features"
order: 50
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/core/rollback-point.ts, src/core/recovery-orchestrator.ts, src/cli/help.ts, src/cli/web/server.ts"
sourceHash: "v0.20.0"
---

当一次对话改动了不想要的工作区文件，或 DSH 宿主本身无法启动时，对话回退与离线救援工具提供两条独立的安全恢复通道。

## 适用场景

- AI 助手在某回合改乱了代码，希望从上一条用户消息开新分支并可选还原工作区文件。
- 导入或升级中断导致进入 SAFE MODE 或遗留环境锁。
- DSH 宿主崩溃无法打开网页端，需要脱离宿主检查快照、体检会话或重装启动器。

## 使用方式

### 对话回退（`↺` / `/rollback`）

- 留点发生在每回合 **`turn/start`（开始前）**，支持通过 `.dsh-rollback-ignore` 排除大目录。
- 点击任意用户消息旁的 **↺ 回退** 或在聊天中输入 `/rollback <id>`，先预览逐文件差异，再确认执行。
- 因运行中的 DSH 不会重读磁盘上的会话日志，回退采用 **Fork 新分支 + 归档原对话** 策略，而非就地截断。
- 留点台账位于 **环境 → 健康 → 工作区 + 会话回滚**。

### 离线救援 CLI 与救急台（11 条命令）

```bash
dcm web                      # 启动仅绑 127.0.0.1 的离线救急台
dcm snapshots                # 列出本机导入前安全快照
dcm restore --dry-run        # 离线预览恢复计划
dcm verify                   # 校验备份 ZIP 完整性
dcm doctor                   # 只读体检插件 dsh.dataDirs 声明
dcm sessions doctor          # 体检会话目录状态
dcm recover-stale-lock       # 回收强杀进程遗留的环境锁
```

完整 11 条命令清单见 [离线救援 CLI 与救急台](/dsh-config-manager-website/zh-cn/docs/offline-cli-guide/)。

## 已知限制

- **默认上限**：对话回退单点上限 `20,000` 个文件 / `512 MiB`，且对话运行中拒绝改写工作区文件。
- **无 CLI rollback 子命令**：对话回退点仅通过 GUI/HTTP 与会话内 `/rollback` 命令访问，不在 `dcm` CLI 子命令中。
- **写入门禁**：CLI/救急台破坏性操作依次校验 `SAFE MODE → 环境锁 → DSH 已停止`，不提供跳过安全门禁的 `--force` 旁路。

## 安全与注意事项

- `dcm web` 仅监听 `127.0.0.1`，通过一次性 URL Token 换取 `HttpOnly; SameSite=Strict` Cookie，并设置 `CSP default-src none`（无外链、无第三方脚本）。
- 解除 SAFE MODE 仅在 `resolveSafeMode()` 确认没有未解决 incident 后允许执行。

## 相关文档

- [离线救援 CLI 与救急台](/dsh-config-manager-website/zh-cn/docs/offline-cli-guide/)
- [快照恢复与回滚指南](/dsh-config-manager-website/zh-cn/docs/restore-guide/)
