---
title: "安全模型与凭据边界"
description: "了解默认零密钥导出、不可信 ZIP 防御、日志脱敏、加密例外、kit.endpoint() 认证边界与漏洞报告渠道。"
lang: "zh-cn"
section: "docs"
order: 110
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "SECURITY.md, src/security/, src/routes/kit.ts, docs/known-issues/known-limits.md"
sourceHash: "v0.20.0"
---

DSH Config Manager 将凭据安全与防误破坏作为硬性工程不变量执行。

## 六条核心安全不变量

1. **默认不导出密钥**：普通备份、定时备份与自动同步恒不写入 API Key、Token 或密码值。
2. **凭据槽位不可回读**：DSH 凭据槽位永不回读明文值，插件仅在需要时做文件级处理。
3. **全程脱敏**：日志与界面错误输出在展示前经过 `redact()` 脱敏兜底。
4. **不可信 ZIP 防御**：防御 Zip Slip、路径穿越、压缩炸弹与 SHA-256 校验和不匹配。
5. **导出加密密码仅存内存**：可选 scrypt + AES-256-GCM 导出密码绝不落盘、绝不进日志；解密后的临时明文 ZIP 用完即删。
6. **唯一持久化例外**：同步通道勾选加密后，同步加/解密密码会存入独立的 DSH credentials 槽位供跨会话复用；取消勾选或点击「删除已保存密码」即清除，绝不写入同步文件或回传浏览器。

## 插件 HTTP API 的真实认证边界

`/api/dsh-config-manager/*` 全部通过 `src/routes/kit.ts` 注册：

- **本机回环请求（`127.0.0.1` / `::1`）**：直接放行（意味着同机其他非浏览器进程无 DSH Cookie 也可调用 exact 路由）。
- **非回环 / 局域网 / 隧道来源**：委托宿主 `connection.admit`（DSH 0.3.0+）或旧版 `requestRejection` 做 Host/Origin/Cookie 校验；无法取得委托时 fail-closed 退回严格回环。
- **推荐远程访问方式**：使用 SSH 端口转发，勿将端口直接暴露给公网或不可信局域网：

```bash
ssh -L 3080:127.0.0.1:3080 you@server
```

## 漏洞报告

请 **不要** 在公开 Issue 中提交安全漏洞细节或 PoC，请使用 GitHub 私密安全公告：

[提交私密安全公告 ↗](https://github.com/xiajiajun516/dsh-config-manager/security/advisories/new)

上游安全策略响应目标：3 个工作日内初步确认，修复发布通常 ≤ 14 天（仅支持最新发布版本）。
