---
title: "快照恢复与回滚指南"
description: "通过界面或离线 CLI 安全恢复导入前快照，理解 WAL 事务日志、planFingerprint 校验与失败自动回滚。"
lang: "zh-cn"
section: "docs"
order: 60
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/core/restore.ts, src/core/restore-wal.ts, src/core/restore-resume.ts, docs/architecture/backup-restore.md"
sourceHash: "v0.20.0"
---

每次导入前，插件都会自动创建安全快照；执行失败或被中断时，你可以依赖自动补偿回滚或手动从快照恢复。

## 方式一：在 DSH 界面恢复

1. 打开 **产物库**，筛选 **本机快照**。
2. 选择目标快照并查看与当前盘面的逐文件差异预览（`dryRun=true`，零写入）。
3. 确认执行恢复；如涉及插件变更，完成后重启 DSH。

## 方式二：离线 CLI 恢复（推荐用于宿主异常）

请先 **完全停止 DSH**，然后依次查看、预览并执行：

```bash
dcm snapshots
dcm restore --id <snapshot-id> --dry-run
dcm restore --id <snapshot-id>
```

CLI 恢复强制校验三道门禁：`SAFE MODE → 环境锁 → DSH 已停止`，且不提供 `--force` 跳过参数。

## 安全机制说明

- **指纹防漂移（`planFingerprint`）**：从预览到执行之间若盘面发生变化，服务端返回 HTTP `409 plan-changed` 拒绝写入。
- **逐动作 WAL 日志**：首个写操作前预登记全部目标指纹，并在覆盖/删除前留存 `pre-restore/` 安全副本。
- **崩溃续跑判定**：中断后仅在每个目标盘面可严格证明为 `beforeFp` 或 `afterFp` 时续跑，否则返回 `423 transaction-recovery-required` 等待人工排查。
- **插件卸载不可自证**：包含插件卸载的恢复中断后，对账一律标记为 `needs-attention`，避免误判已恢复。

## 已知限制

- **凭据值不可回滚**：DSH 不回读已写入的凭据明文，因此快照无法把已修改的 API Key 还原成旧值。
- **硬链接边界**：`realpath` 围栏能挡住 symlink / junction 写穿，但无法拦截同卷硬链接。
