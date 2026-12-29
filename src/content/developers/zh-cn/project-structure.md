---
title: "目录与模块结构"
description: "基于 v0.20.0（2026-12-29 实测）盘点的主仓库 src/ 模块职责、源码与测试文件分布。"
lang: "zh-cn"
section: "developers"
order: 20
status: "implemented"
lastVerified: "2026-12-29"
sourceRef: "audit/project-audit.md, docs/architecture/core.md"
sourceHash: "v0.20.0"
---

以下计数基于 `2026-12-29` 对主仓库 `xiajiajun516/dsh-config-manager@v0.20.0` 的 `git ls-tree -r v0.20.0` 直接盘点，明确区分**源码文件**、**测试文件**与**测试用例**。

## 源码与测试分布

| 模块 | 源码文件 | 测试文件 | 职责 |
| --- | ---: | ---: | --- |
| `src/sync/` | 188 | 246 | 同步引擎、四传输通道、Sync 2.0 `objects/` 与撤销账本、自动同步与 GFS 保留策略 |
| `src/client/` | 253 | 127 | React 18 设置面板壳、CSS Modules、`run-store`、弹窗与视图 |
| `src/core/` | 131 | 126 | 核心引擎（导出/分析/导入/快照/WAL 恢复/回滚点/9 个模型工具） |
| `src/ui/` | 77 | 73 | 框架无关纯函数视图逻辑、i18n 与差异渲染（Node 可测） |
| `src/foreign/` | 75 | 47 | 30 个外部 AI Agent 读取器与 IR 转码流水线 |
| `src/utils/` | 42 | 35 | 路径、ZIP、哈希、原子写、环境锁、代理与守卫工具 |
| `src/adapters/` | 39 | 30 | 配置分区适配器与 `file-collection` / `plugin-data` 基础设施 |
| `src/routes/` | 28 | 10 | `kit.endpoint()` 围栏与按域拆分的 HTTP 路由组 |
| `src/cli/` | 19 | 12 | 独立 `dcm` CLI（11 条命令）与 `web/` 离线救急台 |
| `src/market/` | 16 | 8 | 配置市场读取、GitHub 私有仓选择器与发布流 |
| `src/host/` | 15 | 1 | 宿主侧服务装配胶水 |
| `src/security/` | 11 | 6 | 敏感扫描、脱敏、ZIP 安全、完整性与加密 |
| `src/schema/` | 10 | 4 | 领域类型、Manifest 与 `SECTION_REGISTRY`（**20 个分区**） |
| `src/profiles/` | 8 | 6 | `$DSH_HOME/profiles/<name>` 档案管理与启停 |
| `src/migrations/` | 4 | 0 | Schema 迁移链（当前 v1） |
| `src/index.ts` + 根测试 | 1 | 2 | Cordis 宿主插件入口（`config-manager`） |
| `tests/`（集成/契约/E2E） | — | 168 *（另含 45 个夹具/辅助文件）* | 打包契约、路由快照、Sync 2.0、Playwright 视觉与回归 |
| `integrations/` | — | 5 *（`*.test.mjs`）* | 外部集成测试脚本 |
| **合计（`v0.20.0` 基线）** | **919** *（`.ts`/`.tsx` 含 3 个 `.d.ts`；另含 22 个 `.css`）* | **906** *（901 个 TS + 5 个 `.mjs`）* | 测试文件 ≠ 测试用例；通过分片 `node --test` 运行 |

*（上方按模块统计的 `src/` 业务文件共 917 个，其余差额为 `.d.ts` 类型声明文件；906 个测试文件内部的单个 `test()`/`it()` **测试用例**总数不作硬编码。）*

## 分层不变量

- `src/client/` 严禁 import `node:*` 内置模块，也严禁发起裸 `fetch`；共享机器码只能放零依赖的 `src/utils/shared-constants.ts`。
- `src/core/` 不依赖 React 或 `node:http`，通过 `ConfigAdapter` / `HostContext` 解耦可测。
- `src/migrations/` 不得反向依赖 `src/core/`。
