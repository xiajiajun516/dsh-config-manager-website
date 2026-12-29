---
title: "跨机迁移与 30 款 AI Agent 导入"
description: "支持 Windows / macOS / Linux 跨系统路径自动映射，以及从 Claude Code、Cursor、Codex 等 30 个 AI Agent 迁移配置与会话。"
lang: "zh-cn"
section: "features"
order: 30
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "src/foreign/registry.ts, src/foreign/truth-table.ts, src/cli/import-source.ts, CHANGELOG.md"
sourceHash: "v0.20.0"
---

无论是在不同操作系统的电脑间搬迁 DSH，还是从其他 AI 编程工具切换到 DSH，都可以通过统一的标准 Bundle v1 ZIP 导入管道完成迁移。

## 适用场景

- 从 Windows 切换到 macOS 或 Linux（或反向迁移），自动重定基主目录并批量替换失效前缀。
- 将现有 AI 工具的提示词、技能、MCP 配置与历史对话迁入 DSH 工作台。
- 从另一份本地 DSH 主目录（`dsh` / `dsh4`）合并历史会话与配置。

## 已核实的 30 个外部来源

主仓库 `src/foreign/registry.ts` 冻结了以下 **30 个**来源 ID（其中 **29 个**支持一并迁移历史会话与所属工作区；Copilot 仅迁移配置）：

`claude-code`、`hermes`、`cursor`、`codex`、`copilot`、`antigravity`、`gemini`、`reasonix`、`opencode`、`mimocode`、`zcode`、`grokbuild`、`openclaw`、`pi`、`kimi`、`kilocode`、`qoder`、`chatgpt`、`workbuddy`、`qwen`、`continue`、`cline`、`goose`、`dsh4`、`zed`、`crush`、`teleagent`、`trae`、`vibe`、`dsh`。

## 使用方式

### 在 DSH 界面

进入 **首页** 工具栏点击 **从其它 agent 导入**（或按 `⌘K`），选择检测到的来源后生成标准备份包，随后复用相同的预览、路径映射与冲突裁决流程。

### Via CLI

```bash
dcm import --from claude-code --dry-run
dcm import --from cursor --out ./cursor-bundle.zip
```

## 已知限制

- **会话格式版本单向兼容**：高版本 DSH 可读取低版本会话日志，反向会被宿主静默跳过。跨版本迁移前，请先将目标机 DSH 升级至不低于源机的版本。
- **外部会话 IR 边界**：部分第三方工具的 reasoning 块或压缩检查点尚无对应 IR 承载通道（上游登记为 `F-01` / `F-02`），会如实计入 `unsupported-session-record`。
- **孤立工作区告警（v0.20.0 `#260`）**：DSH `0.4.0+` 无法解析目录路径的孤立工作区会跳过并给出明确告警，不再中断整份备份。

## 安全与注意事项

- **只读来源目录**：转换过程绝不修改外部 Agent 的原始配置文件或会话日志。
- **凭据值绝不读取**：MCP `env` / `headers`、`settings.env` 与 URL userinfo 中的密钥会被自动剥离，仅保留需要你在 DSH 中重新补录的引用名。

## 相关文档

- [跨机与外部 Agent 迁移指南](/dsh-config-manager-website/zh-cn/docs/migration-guide/)
- [数据契约与兼容矩阵](/dsh-config-manager-website/zh-cn/developers/contracts-and-formats/)
