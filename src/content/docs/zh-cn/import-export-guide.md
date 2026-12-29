---
title: "导入导出与加密指南"
description: "了解 Bundle v1 备份包结构、scrypt + AES-256-GCM 加密容器（DCA1）、customData 自定义规则与冲突决策。"
lang: "zh-cn"
section: "docs"
order: 70
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/core/analyzer.ts, src/security/encryption.ts, docs/contracts/bundle-format-v1.md, CHANGELOG.md"
sourceHash: "v0.20.0"
---

导出的配置包遵循标准 Bundle v1 格式（ZIP + `manifest.json` + `checksums.json`），可直接跨机、跨系统传输或离线归档。

## 加密备份（DCA1 容器）

- 勾选 **导出密钥** 会自动启用 **scrypt + AES-256-GCM** 整包加密（每次导出生成随机 salt 与 IV）。
- 导出密码 **仅驻留内存**，绝不落盘、绝不写入日志。
- 导入加密包时，必须先在导入面板解锁容器（DCA1 → 临时 `0600` 明文 ZIP，处理完即清理）。
- **重要提醒**：密码丢失无法找回（设计使然）。

## 自定义数据（`customData`）

如需一并打包 `$DSH_HOME` 之外或额外的文件/目录，可在 `$DSH_HOME/dsh-config-manager/custom-data.json` 按 `dsh.dataDirs` 协议声明规则：

- 规则本身随 `self` 分区导出。
- 跨机导入时会先提示确认创建，**绝不覆盖目标机已有的同名规则**。

## 冲突裁决与缺失插件处理

在 **导入预览（Dry-Run）** 阶段：

- 同名冲突可逐项或批量选择 **保留当前** 或 **使用备份**。
- 若目标 profile 尚未安装备份中 `pluginData` / `pluginAssets` 对应的插件（v0.20.0 `#264`），系统会明确提示需先安装该插件并跳过写入，不再笼统报 `Error` 或触发回滚。
- 执行后失败会自动触发逆序补偿回滚。

## 体积与安全限制

| 限制项 | 数值 / 行为 |
| --- | --- |
| 上传 ZIP 上限 | `256 MiB`（超限 HTTP 413） |
| 导入执行 JSON 体上限 | `4 MiB` |
| 单条目 JSON 解析上限（自有包） | `512 MiB`（嵌套深度保护 `64`） |
| 本地 `link:` / `file:` 插件打包 | `100 MB`（超限或无 `npm` 时跳过/回退） |
