# Source of Truth Registry

> Establishes the single authoritative source for every category of information displayed on `dsh-config-manager-website`.
> **Rule**: When two sources disagree, follow the precedence order in Section 2 and record the discrepancy explicitly in `audit/documentation-audit.md` rather than guessing.

## 1. Domain-to-Source Matrix

| Information Domain | Authoritative Source | Verification Path / Endpoint |
| --- | --- | --- |
| **Feature implementation** | Main repo source code | `xiajiajun516/dsh-config-manager` → `src/` |
| **Feature behavior & invariants** | Main repo automated tests | `src/**/*.test.ts`, `tests/**/*.test.ts` |
| **Official version & releases** | GitHub Releases + `package.json` | `https://github.com/xiajiajun516/dsh-config-manager/releases`, `package.json`, `CHANGELOG.md` |
| **npm package & dist-tags** | npm Registry | `npm view dsh-config-manager` / `https://www.npmjs.com/package/dsh-config-manager` |
| **Installation commands** | Published artifacts & upstream docs | `README.md`, `README.zh-CN.md`, `package.json` (`bin`, `engines`) |
| **DSH & Node compatibility** | Package manifest & compat matrix | `package.json` (`engines`, `peerDependencies`), `docs/contracts/compat-matrix.md` |
| **Config sections & sync opt-in** | Section registry code | `src/schema/section-registry.ts` |
| **CLI commands, flags & exit codes** | CLI help source | `src/cli/help.ts` |
| **Agent (model) tools & boundaries** | Model tools implementation & spec | `src/core/model-tools.ts`, `docs/architecture/agent-tools.md` |
| **Foreign AI agent sources (30)** | Foreign source registry | `src/foreign/registry.ts` |
| **Wire / storage / sync contracts** | Contract docs & JSON schemas | `docs/contracts/*.md`, `docs/contracts/*.schema.json` |
| **Plugin data protocol (`dsh.dataDirs`)** | Dedicated upstream protocol repo | `https://github.com/xiajiajun516/dsh-data-dirs` |
| **Security invariants & disclosure** | Security policy & security code | `SECURITY.md`, `src/security/` |
| **Known limitations & gaps** | Upstream known-issues ledger | `docs/known-issues/known-limits.md`, `docs/known-issues/known-gaps.md` |
| **GitHub stats (Stars / Forks)** | GitHub REST API | `GET /repos/xiajiajun516/dsh-config-manager` (via CI snapshot) |
| **Community links** | Live verified GitHub repo features & upstream PRs `#284`/`#285` | Repo URL, Issues, Discussions, Security Advisories, verified Discord invite (`https://discord.gg/bQRM3YVTKw`, PR `#285` / `ADR-016`) |
| **Author support links** | Upstream PR `#284` (`06bf894d`) & `.github/FUNDING.yml` | GitHub Sponsors (`https://github.com/sponsors/xiajiajun516`), WeChat tip QR (`src/client/about/assets/wechat-tip-qr.png`) |
| **Product screenshots & brand icon** | Main repo assets | `assets/screenshot-*.png`, `assets/*.svg`, `icon.svg` |
| **Website visual design & tokens** | Website Design System | [`design/DESIGN-SYSTEM.md`](../design/DESIGN-SYSTEM.md), [`design/UI-COMPONENTS.md`](../design/UI-COMPONENTS.md) |
| **Website technical decisions** | Website ADR log | [`.governance/DECISIONS.md`](../.governance/DECISIONS.md), [`architecture/TECHNOLOGY-DECISIONS.md`](../architecture/TECHNOLOGY-DECISIONS.md) |

## 2. Conflict Precedence Order

If sources contradict each other (e.g., `README.md` says "5 model tools" while code registers 9), resolve strictly in this order:

1. **Executable Source Code & Passing Tests** (highest authority for what actually exists and runs)
2. **Formal Contracts & Schemas** (`package.json`, `docs/contracts/*.schema.json`, GitHub Releases)
3. **Maintained Architecture Docs** (`docs/architecture/*.md`, `SECURITY.md`)
4. **Overview / Marketing Docs** (`README.md`, `README.zh-CN.md`, `docs/overview.md`)
5. **Website Pages** (lowest — always derived, never authoritative over upstream)

## 3. Handling Stale Upstream Docs

Because the main repository is read-only from website work:
- The website MUST reflect **reality** (verified code/tests), not outdated upstream README claims.
- Record every discovered upstream discrepancy in `audit/documentation-audit.md` so the maintainer can separately fix the main repo if desired.
- Do not invent explanations for discrepancies; cite exact file paths and symbols.

## 4. Verification

- Phase 1 establishes the verified baseline in `audit/project-audit.md`, `audit/feature-matrix.md`, `audit/documentation-audit.md`, and `audit/technical-findings.md`.
- Every public docs page records its `sourceRef` and `sourceHash` frontmatter pointing back to this table.
