---
title: "备份与定时策略指南"
description: "掌握手动备份、20 个配置分区选择、GFS 定时全量备份、离线 CLI 备份与完整性校验。"
lang: "zh-cn"
section: "docs"
order: 50
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/core/exporter.ts, src/sync/backup-scheduler.ts, src/sync/retention-policy.ts, src/cli/help.ts"
sourceHash: "v0.20.0"
---

DSH Config Manager 提供手动导出、导入前自动快照、定时全量备份与离线文件级备份四种互补策略。

## 手动备份与导出

1. 在 **首页** 点击 **导出 ZIP**（或 **立即备份**）。
2. 默认已勾选推荐的可移植分区；你可展开分类树按单元精细调整，覆盖全部 20 个注册分区。
3. 可选填自定义文件名与备注（备注保存在 `<dataDir>/exports/.backup-notes.json`）。
4. 备份文件保存在 `$DSH_HOME/dsh-config-manager/exports/`，附带 SHA-256 `checksums.json`。

## 定时全量备份（GFS 保留策略）

在定时备份设置中可选择 `6h`、`12h`、`24h`、`7d` 或每周固定时刻：

- 宿主启动后延迟 **2 分钟**触发首次检查，避免占用插件激活期。
- 支持 GFS 分层保留策略（`keepDays` / `keepLast` / `keepMonthly` / `keepYearly`）自动清理过期文件。
- **安全约束**：定时备份恒以 `includeSecrets: false` 运行且不加密，密钥绝不会落入定时归档。

## 离线 CLI 备份与校验

在 DSH 未运行或无法启动时，可直接用 CLI 备份文件级分区并校验：

```bash
dcm backup --dry-run
dcm backup --sections skills,agentPresets,agentInstructions,self,pluginFiles
dcm verify
```

`dcm verify` 支持对单个文件或整个导出目录输出 `OK` / `CORRUPT` / `MISSING` 三态结果（也支持 `--json`），发现异常时返回非 0 退出码。

## 注意事项

- 离线 `dcm backup` 跳过符号链接与 Windows Junction 并打印告警，与宿主导出安全规则保持一致（`v0.19.3`）。
- 若需要备份 `absolute` 路径或依赖 `envOverrides` 的插件数据，请在 DSH 界面内执行导出。
