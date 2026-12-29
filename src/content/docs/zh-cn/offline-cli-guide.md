---
title: "离线救援 CLI 与救急台"
description: "掌握零 @deepseek-ai/* 依赖的 11 条 dcm 命令行工具与本机回环救急台（dcm web）。"
lang: "zh-cn"
section: "docs"
order: 100
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/cli/help.ts, src/cli/index.ts, src/cli/web/server.ts"
sourceHash: "v0.20.0"
---

独立 CLI（`dsh-config-manager` 或缩写 `dcm`）拥有零 `@deepseek-ai/*` 运行时依赖，在 DSH 宿主无法启动时也可安全诊断与修复。

## 全局安装

```bash
npm install -g dsh-config-manager@latest --omit=peer
```

## 全部 11 条命令一览（依据 `src/cli/help.ts`）

| 命令 | 分组 | 用途 |
| --- | --- | --- |
| `dcm web` | 救急台 | 启动仅绑 `127.0.0.1` 的离线救援网页控制台（一次性 Token 换 HttpOnly Cookie） |
| `dcm snapshots` | 只读查看 | 列出本机导入前安全快照 |
| `dcm doctor [<package.json>] [--json]` | 只读查看 | 体检插件 `dsh.dataDirs` 声明（注意：主仓 README 表格遗漏了此命令） |
| `dcm verify [<file\|path>] [--json]` | 只读查看 | 校验备份 ZIP 完整性（`OK` / `CORRUPT` / `MISSING`） |
| `dcm sessions list \| doctor \| repair [--fix]` | 查看/修复 | 列出、体检或归位/去重会话目录（`repair` 缺省只报告） |
| `dcm backup [--sections ...] [--dry-run]` | 备份 | 离线文件级备份并立即自检 |
| `dcm import --from <source> [--dry-run]` | 迁移 | 将 30 个外部 AI Agent 配置与会话转为标准 bundle v1 ZIP |
| `dcm restore [--id <id>] [--dry-run]` | 修复 | 离线预览或恢复导入前安全快照 |
| `dcm recover-stale-lock` | 修复 | 回收强杀 DSH 进程遗留的环境锁（确证持有进程已死亡才回收） |
| `dcm reinstall [--dry-run] [--yes]` | 危险 | 跨平台重装 `@deepseek-ai/dsh` 启动器（留 `.reinstall-backup`） |
| `dcm help [command]` | 帮助 | 显示速查页或指定命令详情 |

## 通用选项与写入门禁

- 通用路径参数：`--data-dir <dir>`、`--data-root <dir>`（以及 `web`/`sessions` 的 `--home <dir>`）。
- 破坏性写入依次校验三道门禁：`SAFE MODE → 环境锁 → DSH 已停止`，**无 `--force` 旁路**。
- `dcm web` 缺省空闲 30 分钟自动退出（设 `--idle-timeout 0` 关闭），并强制 `CSP default-src none`。
