---
title: "备份、快照与自动回滚"
description: "覆盖 20 个配置分区的便携备份、GFS 定时备份、导入前安全快照与 WAL 事务恢复机制。"
lang: "zh-cn"
section: "features"
order: 10
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/core/exporter.ts, src/core/backup.ts, src/core/restore.ts, src/core/restore-wal.ts, src/schema/section-registry.ts"
sourceHash: "v0.20.0"
---

备份与恢复是 DSH Config Manager 的核心安全底座。所有写入类操作都先建立可验证的恢复点，避免配置损坏或误覆盖。

## 适用场景

- 升级 DSH、安装新插件或调整 MCP 前建立本地回滚点。
- 定期自动保存全量配置副本（不含密钥）。
- 在新机器或重装系统后通过便携 ZIP 恢复环境。

## 核心能力

### 便携全量备份与 20 个配置分区

导出引擎基于 `src/schema/section-registry.ts` 注册的 **20 个配置分区**工作（含 `settings`、`ui`、`providers`、`plugins`、`mcp`、`prompts`、`skills`、`agentPresets`、`agentInstructions`、`workspaces`、`pluginFiles`、`credentialsStatus`、`secrets`、`sessions`、`self`、`pluginData`、`pluginAssets`、`attachments`、`sharedAgents` 与 `customData`）。每次导出均生成带 SHA-256 `checksums.json` 的标准 Bundle v1 ZIP。

### 定时全量备份（GFS 保留策略）

支持按 `6h / 12h / 24h / 7d` 或每周固定时刻自动运行，并结合 GFS 分层保留策略自动裁剪过期备份。定时备份恒不含密钥且不加密。

### 导入前安全快照与 WAL 事务恢复

每次执行导入前自动调用 `createSnapshot()` 生成导入前安全快照，并在首次写盘前预登记 WAL 日志（`src/core/restore-wal.ts`）。恢复支持 `dryRun` 零写入预览与 `planFingerprint` 校验，中断后仅在逐项可证安全时续跑，否则进入 SAFE MODE 等待人工确认。

## 命令行调用

```bash
dcm snapshots
dcm restore --dry-run
dcm verify
```

## 已知限制与注意事项

- **凭据值不可回读**：DSH 不回读已写入的凭据明文；默认备份仅记录键名，如需恢复凭据需使用加密导出包。
- **插件变更需重启**：恢复涉及插件安装或卸载后，必须重启 DSH 宿主才能生效。
- **离线备份子集**：`dcm backup` 不依赖 `HostContext`，仅收集文件级分区与受限插件数据子集（跳过符号链接与 Windows Junction 并给出告警）。
