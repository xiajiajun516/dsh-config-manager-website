---
title: "跨机与外部 Agent 迁移指南"
description: "在 Windows、macOS 与 Linux 间平滑迁移配置，或从 30 个其他 AI Agent 导入配置与历史会话。"
lang: "zh-cn"
section: "docs"
order: 80
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/foreign/registry.ts, src/cli/import-source.ts, docs/contracts/compat-matrix.md, CHANGELOG.md"
sourceHash: "v0.20.0"
---

无论跨操作系统搬迁 DSH，还是从其他 AI 编程工具迁入，都建议先做只读预览并确认 DSH 版本兼容性。

## 跨操作系统迁移（Windows ↔ macOS / Linux）

1. 在源机执行 **导出 ZIP**（如需迁移 API Key 请开启加密导出）。
2. 在目标机打开 **导入** 并上传 ZIP 包。
3. 导入向导会自动检测失效的绝对路径，并提供 **批量前缀替换**（例如 `C:\Users\alice\` → `/Users/bob/`）。
4. 确认冲突裁决并执行；完成后如插件或 MCP 变更请重启 DSH。

> **DSH 0.4.0+ 提示（v0.20.0 `#260`）**：工作区导出已适配新布局解析主目录；孤立损坏的工作区会跳过并告警，不会中断整份备份。

## 从 30 个 AI Agent 迁移

进入 **首页 → 从其它 agent 导入**（或按 `⌘K`），也可以通过离线 CLI 先转换生成标准 ZIP：

```bash
dcm import --from claude-code --dry-run
dcm import --from cursor --out ./cursor-bundle.zip
```

支持的 **30 个来源 ID**（其中 29 个迁移历史会话与工作区，Copilot 仅迁移配置）：

`claude-code`、`hermes`、`cursor`、`codex`、`copilot`、`antigravity`、`gemini`、`reasonix`、`opencode`、`mimocode`、`zcode`、`grokbuild`、`openclaw`、`pi`、`kimi`、`kilocode`、`qoder`、`chatgpt`、`workbuddy`、`qwen`、`continue`、`cline`、`goose`、`dsh4`、`zed`、`crush`、`teleagent`、`trae`、`vibe`、`dsh`。

转换产物完全复用常规预览、冲突裁决与快照回滚流程，**绝不读取任何密钥值**。

## 会话格式版本兼容性（重要）

DSH 会话日志格式为 **单向兼容**：高版本 DSH 可读取低版本日志，低版本会静默跳过高版本会话。跨版本迁移前，请先将目标机 DSH 升级到不低于源机的版本。
