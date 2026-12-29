---
title: "插件数据集成（dsh.dataDirs）"
description: "第三方 DSH 插件如何通过 dsh.dataDirs v3 协议声明数据目录、支持 SQLite WAL 一致性快照并通过 dcm doctor 体检。"
lang: "zh-cn"
section: "developers"
order: 70
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "CHANGELOG.md, src/adapters/plugin-data.ts, src/cli/help.ts, https://github.com/xiajiajun516/dsh-data-dirs"
sourceHash: "v0.20.0"
---

DSH Config Manager 不提供虚构的第三方 JS 扩展钩子 API；第三方插件的数据备份与恢复通过独立规范 **`dsh.dataDirs`**（[xiajiajun516/dsh-data-dirs ↗](https://github.com/xiajiajun516/dsh-data-dirs)）声明接入。

## `dsh.dataDirs` v3 协议要点

自 `v0.18.1` 起协议规范与 Schema 已外迁至独立仓库 `dsh-data-dirs`，本插件作为参考实现锁定经校验的机器产物：

- **相对路径约束**：插件 `package.json` 中的 `dsh.dataDirs` 声明严格只接受 **相对 `path`**（不接受绝对路径逃逸）。
- **宿主代理读取自定义目录（v0.19.0）**：声明 v3 协议的插件可由宿主代理读取其自身设置命名空间内的自定义数据路径。
- **SQLite WAL 在线一致性快照（v0.19.0）**：导出活跃 SQLite WAL 数据库时自动执行在线一致快照，恢复时清理残留事务日志碎片，降低热拷损坏风险。
- **符号链接与 Junction 安全**：宿主导出与离线 `dcm backup` 均跳过符号链接和 Windows Junction 并提示告警（`v0.19.3`）。

## 本地校验声明

使用独立 CLI 的 `doctor` 命令只读体检插件 `package.json` 的 `dsh.dataDirs` 声明：

```bash
dcm doctor ./package.json --json
```

## 用户级自定义数据（`customData`）

对于尚未声明 `dsh.dataDirs` 的本地目录或额外文件，用户可在 `$DSH_HOME/dsh-config-manager/custom-data.json` 中自行声明规则（仍支持主目录外的绝对路径），该规则随 `self` 分区导出。
