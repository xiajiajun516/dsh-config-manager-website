---
title: "数据契约与兼容矩阵"
description: "汇总 Bundle v1、Sync v1/v2、磁盘删除契约、DSH 兼容区间（>=0.1.0-rc.6 <0.5.0-0）以及全部 20 个注册配置分区。"
lang: "zh-cn"
section: "developers"
order: 50
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "docs/contracts/, src/schema/section-registry.ts, package.json"
sourceHash: "v0.20.0"
---

所有对外 wire 格式与存储契约的权威真源均位于主仓库 `docs/contracts/` 与 `src/schema/`。

## 兼容区间（依据 `package.json`）

- **`engines.dsh`**：`>=0.1.0-rc.6 <0.5.0-0`（共 16 个可选 `@deepseek-ai/*` peer + `react`/`react-dom` = **18 条** peer 声明）。
- **`engines.node`**：`^22.19.0 || >=24.0.0`（DSH `0.4.0-alpha.1` 自身要求 `^24.22.3 || >=26.13.1`）。
- **运行时真实 import 的官方包（4 个）**：`dsh-settings`、`dsh-credentials`、`dsh-home-paths`、`dsh-tools`。其余包均为纯类型依赖，编译后不留运行时引用。

## 上游核心契约索引

- `docs/contracts/bundle-format-v1.md` & `bundle-manifest.schema.json`：标准导出 ZIP 清单与校验和契约。
- `docs/contracts/sync-channel-v1.md` & `sync-v2-api-v1.md`：同步通道命名空间、墓碑水位与 v2 数据面 API 契约。
- `docs/contracts/disk-delete-api-v1.md`：空间占用 14 区白名单与预览/删除 `planId` 契约。
- `docs/contracts/compat-matrix.md`：升级风险表（R1–R15）与 major 升级判据（M1–M8）。

## 全部 20 个注册配置分区（`src/schema/section-registry.ts`）

| 顺序 | 分区 ID | 可移植性 | 同步准入 | 风险 | 默认导出 |
| ---: | --- | --- | --- | --- | --- |
| 1 | `settings` | `portable` | `off` | `low` | 是 |
| 2 | `ui` | `portable` | `off` | `low` | 是 |
| 3 | `providers` | `portable` | `off` | `low` | 是 |
| 4 | `plugins` | `portable` | `off` | `medium` | 是 |
| 5 | `mcp` | `platformSpecific` | `auto` | `medium` | 是 |
| 6 | `prompts` | `portable` | `off` | `low` | 是 |
| 7 | `skills` | `portable` | `off` | `low` | 是 |
| 8 | `agentPresets` | `portable` | `off` | `low` | 是 |
| 9 | `agentInstructions` | `portable` | `off` | `low` | 是 |
| 10 | `workspaces` | `platformSpecific` | `manual` | `medium` | 是 |
| 11 | `pluginFiles` | `deviceSpecific` | `off` | `high` | 否 |
| 12 | `credentialsStatus` | `deviceSpecific` | `off` | `high` | 是 |
| 13 | `secrets` | `deviceSpecific` | `off` | `high` | 否 |
| 14 | `sessions` | `deviceSpecific` | `manual` | `high` | 否 |
| 15 | `self` | `portable` | `off` | `low` | 是 |
| 16 | `pluginData` | `deviceSpecific` | `manual` | `high` | 否 |
| 17 | `pluginAssets` | `deviceSpecific` | `manual` | `high` | 否 |
| 18 | `attachments` | `deviceSpecific` | `off` | `high` | 否 |
| 19 | `sharedAgents` | `platformSpecific` | `auto` | `low` | 否 |
| 20 | `customData` | `deviceSpecific` | `manual` | `high` | 否 |
