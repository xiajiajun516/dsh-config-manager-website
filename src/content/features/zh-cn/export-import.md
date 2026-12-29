---
title: "导出、导入与加密预览"
description: "生成带 SHA-256 校验的标准 Bundle v1 ZIP，支持可选 scrypt + AES-256-GCM 加密、零写入 Dry-Run 预览与逐项冲突裁决。"
lang: "zh-cn"
section: "features"
order: 20
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/core/exporter.ts, src/core/analyzer.ts, src/security/encryption.ts, src/adapters/plugin-data.ts, CHANGELOG.md"
sourceHash: "v0.20.0"
---

导出与导入链路围绕「只读打包、不可信归档防御、先预览再写入」设计，让你在不破坏现有环境的前提下跨机携带配置。

## 适用场景

- 手动制作一份可离线保存、可传输的便携配置 ZIP 备份。
- 在需要迁移 API Key / Token 时使用口令加密打包，避免明文凭据外泄。
- 在导入旧备份或他人分享包前，先检查兼容性、失效路径与同名冲突。

## 使用方式

### 在 DSH 界面

1. **导出**：进入 **首页** 或 **产物库** → **导出 ZIP**，按分区或逐单元调整内容，可自定义文件名与备注。勾选 **导出密钥** 会自动联动启用加密。
2. **导入**：打开 **导入** → 上传 ZIP（上限 `256 MiB`）→ 若为加密容器（DCA1），输入导出密码解锁 → 查看零写入 **Dry-Run 预览** 与迁移咨询结论 → 批量映射失效路径并逐项选择 **保留当前 / 使用备份** → 确认执行。

### 命令行辅助校验

```bash
dcm verify
dcm backup --dry-run
```

## 已知限制

- **上传与 JSON 体积上限**：HTTP 上传上限 `256 MiB`；导入执行请求 JSON 体上限 `4 MiB`。
- **缺失插件数据提示**：目标 profile 尚未安装声明对应数据的插件时（`#264`），导入计划会标为依赖缺失告警并跳过写入，不会笼统报错或触发整体回滚。
- **密码不可找回**：加密备份密码仅驻留内存，绝不落盘；一旦遗忘无法解密恢复。
- **本地插件打包上限**：`link:` / `file:` 本地源插件通过 `npm pack` 打包随行，单插件超过 `100 MB` 或缺少 `npm` 时会跳过或回退。

## 安全与注意事项

- **默认零密钥**：未开启加密导出时仅保存凭据键名，不写入 API Key、Token 或密码值。
- **不可信 ZIP 防御**：内置 Zip Slip、路径穿越、压缩炸弹与 `checksums.json` 完整性校验。
- **加密误报修复（v0.20.0 `#265`）**：已区分「文件分区处理过敏感内容」与「内嵌凭据明文」，空凭据或未内嵌凭据时不再误报；读取凭据文件出错时会立即中止导出。
- **自定义数据**：可通过 `$DSH_HOME/dsh-config-manager/custom-data.json` 按 `dsh.dataDirs` 协议声明额外目录，跨机导入时会先提示确认且不覆盖已有规则。

## 相关文档

- [导入导出与加密指南](/dsh-config-manager-website/zh-cn/docs/import-export-guide/)
- [安全模型与凭据边界](/dsh-config-manager-website/zh-cn/docs/security-guide/)
