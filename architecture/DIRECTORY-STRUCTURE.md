# Directory Structure Specification

> Defines the canonical directory layout and ownership boundaries for `dsh-config-manager-website`.
> Do not create arbitrary top-level directories without updating this document per [`.governance/CHANGE-POLICY.md`](../.governance/CHANGE-POLICY.md).

## 1. Canonical Tree

```text
dsh-config-manager-website/
├── AGENTS.md                       # Unified entry point for developers & AI Agents
├── README.md                       # Website repo overview, local dev, build, test & deploy guide
├── playwright.config.ts            # Playwright E2E / responsive / a11y / performance configuration
├── eslint.config.js                # ESLint 10 flat config (G3 lint gate: TS/Astro/JS/MJS)
├── .gitignore                      # Excludes node_modules, dist, .astro, pagefind, .env
│
├── .governance/                    # Phase 0 project governance rules & ADRs
│   ├── PROJECT-CHARTER.md          # Locked charter, boundaries, languages, non-goals
│   ├── PRINCIPLES.md               # 8 core principles (scope, enforcement, verification)
│   ├── AGENT-RULES.md              # Agent operating rules & escalation procedure
│   ├── CHANGE-POLICY.md            # 7-step specification modification process
│   ├── DECISIONS.md                # Append-only ADR ledger (10 fields, 4 statuses)
│   └── DRIFT-PREVENTION.md         # Pre/post-task checklists & rule-to-check matrix
│
├── docs/                           # Documentation governance standards
│   ├── DOCUMENTATION-STANDARDS.md  # Writing, frontmatter, code, link & glossary rules
│   ├── CONTENT-STRUCTURE.md        # Locked IA, nav, collections & slug map
│   ├── BILINGUAL-CONTENT-MAP.md    # Complete 32-pair ZH/EN route & UI key map
│   ├── TRANSLATION-POLICY.md       # Bilingual parity, missing & stale checks
│   ├── CONTENT-REVIEW.md           # Factual review checklist & forbidden claims
│   └── SOURCE-OF-TRUTH.md          # Upstream authoritative sources & precedence
│
├── design/                         # Locked visual design system & UX rules
│   ├── DESIGN-SYSTEM.md            # --dcm-* tokens (color, type, space, radius, motion)
│   ├── DESIGN-IMPLEMENTATION.md    # Ready-to-implement CSS, Shiki, WCAG contrast & no-FOUC
│   ├── INFORMATION-ARCHITECTURE.md # Homepage & page-type layout blueprints + asset plan
│   ├── BRAND-GUIDELINES.md         # Naming, icon.svg, voice, screenshot honesty
│   ├── UI-COMPONENTS.md            # Locked spec for 11 core UI components
│   ├── COMPONENT-CONTRACTS.md      # TypeScript props, ARIA, keyboard & DOM contracts
│   ├── UX-PRINCIPLES.md            # Personas, flows, restraint, degraded states
│   ├── RESPONSIVE-RULES.md         # Breakpoints & zero-overflow invariants
│   └── ACCESSIBILITY.md            # WCAG 2.1 AA baseline & keyboard rules
│
├── architecture/                   # Website architecture & contracts
│   ├── SYSTEM-ARCHITECTURE.md      # SSG, i18n, GitHub API, Pages, SEO (search retired ADR-015)
│   ├── SITE-SITEMAP.md             # Full 66-route sitemap & SEO metadata contract
│   ├── DATA-SYNC-ARCHITECTURE.md   # Scheduled GitHub API & release sync spec
│   ├── DIRECTORY-STRUCTURE.md      # This file
│   ├── TECHNOLOGY-DECISIONS.md     # Stack comparison matrix & locked deps
│   └── INTEGRATION-CONTRACTS.md    # Upstream repo, GitHub API, npm & Pages contracts
│
├── quality/                        # Quality, testing, security & release policies
│   ├── QUALITY-STANDARDS.md        # CI gates & no-bypass policy
│   ├── GOVERNANCE-STRESS-TEST.md   # 8-domain adversarial stress-test spec
│   ├── TESTING-STRATEGY.md         # 5-layer verification strategy
│   ├── SECURITY-POLICY.md          # Least-privilege CI, Dependabot, sanitization
│   └── RELEASE-POLICY.md           # Deploy gating, release sync & rollback
│
├── templates/                      # Reusable authoring templates
│   ├── PAGE-TEMPLATE.md            # Standard bilingual page template
│   ├── FEATURE-TEMPLATE.md         # Standard feature doc template
│   ├── ADR-TEMPLATE.md             # 10-field ADR template
│   └── CHANGELOG-TEMPLATE.md       # Bilingual release note display template
│
├── audit/                          # Point-in-time audit & validation deliverables
│   ├── governance-audit.md         # Phase 0 governance audit report
│   ├── governance-validation.md    # Phase 0 validator run evidence
│   ├── governance-stress-test-report.md # Phase 3 8-domain stress-test results
│   ├── project-audit.md            # Phase 1 main repo audit
│   ├── feature-matrix.md           # Phase 1 verified feature status matrix
│   ├── documentation-audit.md      # Phase 1 main repo docs & drift audit
│   └── technical-findings.md       # Phase 1 user journeys, compat & assets
│
├── scripts/                        # Deterministic Node ESM automation scripts
│   ├── check-governance.mjs        # Active Phase 0+ governance & link validator
│   ├── run-stress-test.mjs         # Active Phase 3 8-domain adversarial test harness
│   ├── guards/                     # 8 standalone enforceable governance guards
│   │   ├── check-design-tokens.mjs
│   │   ├── check-bilingual-parity.mjs
│   │   ├── check-content-standards.mjs
│   │   ├── check-component-reuse.mjs
│   │   ├── check-adr-constraints.mjs
│   │   ├── check-main-repo-boundary.mjs
│   │   ├── check-feature-truthfulness.mjs
│   │   └── check-ci-gates.mjs
│   ├── check-dist-smoke.mjs        # Active built-output, SEO/OG, security & HTTP smoke check
│   ├── check-external-links.mjs    # Active G8 external link & external resource checker
│   └── sync-github-data.mjs        # Active GitHub metadata & releases sync
│
├── src/                            # (Phase 4) Astro 7 website source
│   ├── content.config.ts           # Zod Content Collections schema
│   ├── pages/                      # Astro routes (/, /zh-cn/*, /en/*, /404; compact changelog/index)
│   ├── layouts/                    # BaseLayout, DocsLayout
│   ├── components/
│   │   ├── ui/                     # Locked core primitives (Button, Card, Dialog, etc.)
│   │   ├── layout/                 # SiteHeader, SiteFooter
│   │   └── docs/                   # DocsSidebar, TableOfContents (composite sections live in pages/ and reuse ui primitives)
│   ├── content/                    # Mirrored bilingual markdown/MDX collections
│   │   ├── features/{zh-cn,en}/
│   │   ├── docs/{zh-cn,en}/
│   │   └── developers/{zh-cn,en}/
│   ├── i18n/                       # ui.ts (typed dictionaries), routing.ts
│   ├── styles/                     # tokens.css (--dcm-*), base.css, prose.css
│   ├── data/                       # Validated github.json, releases.json & release-summaries.json snapshots
│   └── lib/                        # Pure helpers (github.ts, navigation.ts, theme.ts, home-interactions.ts)
│
├── public/                         # Static assets copied verbatim (favicon, robots.txt, fonts/, icons.svg, images/)
├── tests/                          # unit/ (node:test) & e2e/ (Playwright + axe-core specs + serve-dist.mjs)
├── .github/
│   ├── workflows/                  # ci.yml, deploy-pages.yml, sync-releases.yml
│   └── dependabot.yml              # Weekly npm + GitHub Actions update checks
└── package.json                    # (Phase 4) Scripts & pinned dependencies
```

## 2. Dependency Direction Rules

Allowed import directions (acyclic):

```text
pages/ ──► layouts/ ──► components/{layout,docs}/ ──► components/ui/
  │           │                         │                            │
  └───────────┴─────────────────────────┴────────────────────────────┴──► i18n/, lib/, data/
styles/tokens.css ──► styles/base.css & component styles (never reversed)
```

- `components/ui/` MUST NOT import from `pages/` or `layouts/`.
- `src/content/` MUST NOT contain executable scripts or raw API calls.
- Scripts under `scripts/` MUST stay zero-dependency or use only already-approved devDependencies.
