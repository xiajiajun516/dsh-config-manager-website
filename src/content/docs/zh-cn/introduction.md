---
title: "产品简介"
description: "了解 DSH Config Manager 的定位、核心安全原则、四大一级页面与 20 个配置分区。"
lang: "zh-cn"
section: "docs"
order: 10
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "README.zh-CN.md, audit/project-audit.md, src/schema/section-registry.ts"
sourceHash: "v0.20.0"
---

DSH Config Manager 是 DeepSeek Harness（DSH）的官方风格配置备份、恢复、迁移与同步插件，同时提供脱离宿主运行的独立救援 CLI。

## 解决什么问题

当你重装系统、更换工作电脑、尝试新插件或在多台设备间协作时，手动拷贝 `$DSH_HOME` 容易遗漏配置、写坏绝对路径、泄露 API Key 或覆盖现有状态。DSH Config Manager 将这些流程收口为可控的流水线：

```text
分析（Analyze）→ 预览（Preview）→ 备份快照（Backup）→ 执行（Apply）→ 校验（Validate）→ 回滚（Rollback）
```

## 核心设计原则

- **默认不导出密钥**：API Key、Token 与密码默认仅记录键名，绝不进入普通备份或日志。
- **零静默覆盖**：导入前强制先执行 Dry-Run 预览，冲突交由你逐项或批量裁决。
- **覆盖 20 个配置分区**：统一注册在 `src/schema/section-registry.ts`，包括设置、界面偏好、模型/Provider、插件、MCP、Prompts、Skills、Agent 预设、指令、工作区、插件数据及自定义数据等。
- **脱离宿主也能救**：独立 `dsh-config-manager`（`dcm`）CLI 拥有零 `@deepseek-ai/*` 运行时依赖，在 DSH 无法启动时依然可用。

## 界面概览

重启 DSH 后，在 **设置 → 备份与迁移** 中共提供四个一级页面：

1. **首页**：状态条、立即备份、导出、导入、从其它 agent 导入与最近活动。
2. **产物库**：本机快照、导出备份文件与市场配置（底栏支持逛市场与发布）。
3. **同步**：Git、WebDAV、S3 兼容与 GitHub Gist 四条通道卡，以及冲突工作台与撤销账本。
4. **环境**：包含 **健康**（体检 / 对话回退台账 / 救援模式）、**档案**（Profiles 管理）与 **空间**（磁盘占用与清理）。

## 下一步

- [安装指南](/dsh-config-manager-website/zh-cn/docs/installation/)
- [3 分钟快速上手](/dsh-config-manager-website/zh-cn/docs/quick-start/)
