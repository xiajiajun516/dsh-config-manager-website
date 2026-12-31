#!/usr/bin/env node
/**
 * Zero-dependency Phase 0+ governance integrity validator.
 * Verifies required files, non-stub depth, AGENTS.md pointers, DESIGN-SYSTEM tokens,
 * all 11 UI components, ADR statuses, and relative markdown links.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const REQUIRED_FILES = [
  'AGENTS.md',
  '.governance/PROJECT-CHARTER.md',
  '.governance/PRINCIPLES.md',
  '.governance/AGENT-RULES.md',
  '.governance/CHANGE-POLICY.md',
  '.governance/DECISIONS.md',
  '.governance/DRIFT-PREVENTION.md',
  'docs/DOCUMENTATION-STANDARDS.md',
  'docs/CONTENT-STRUCTURE.md',
  'docs/BILINGUAL-CONTENT-MAP.md',
  'docs/TRANSLATION-POLICY.md',
  'docs/CONTENT-REVIEW.md',
  'docs/SOURCE-OF-TRUTH.md',
  'design/DESIGN-SYSTEM.md',
  'design/DESIGN-IMPLEMENTATION.md',
  'design/INFORMATION-ARCHITECTURE.md',
  'design/BRAND-GUIDELINES.md',
  'design/UI-COMPONENTS.md',
  'design/COMPONENT-CONTRACTS.md',
  'design/UX-PRINCIPLES.md',
  'design/RESPONSIVE-RULES.md',
  'design/ACCESSIBILITY.md',
  'architecture/SYSTEM-ARCHITECTURE.md',
  'architecture/SITE-SITEMAP.md',
  'architecture/DATA-SYNC-ARCHITECTURE.md',
  'architecture/DIRECTORY-STRUCTURE.md',
  'architecture/TECHNOLOGY-DECISIONS.md',
  'architecture/INTEGRATION-CONTRACTS.md',
  'quality/QUALITY-STANDARDS.md',
  'quality/GOVERNANCE-STRESS-TEST.md',
  'quality/TESTING-STRATEGY.md',
  'quality/SECURITY-POLICY.md',
  'quality/RELEASE-POLICY.md',
  'templates/PAGE-TEMPLATE.md',
  'templates/FEATURE-TEMPLATE.md',
  'templates/ADR-TEMPLATE.md',
  'templates/CHANGELOG-TEMPLATE.md',
  'audit/governance-audit.md',
  'audit/governance-validation.md',
  'audit/governance-stress-test-report.md',
  'audit/phase-4a-audit.md',
  'audit/phase-4b-audit.md',
  'audit/phase-4c-audit.md',
  'audit/phase-4d-audit.md',
  'audit/dependency-security-audit.md',
  'audit/astro-upgrade-evaluation.md',
  '.governance/external-main-repo-baseline.json',
  'scripts/run-stress-test.mjs',
  'scripts/guards/check-design-tokens.mjs',
  'scripts/guards/check-bilingual-parity.mjs',
  'scripts/guards/check-content-standards.mjs',
  'scripts/guards/check-component-reuse.mjs',
  'scripts/guards/check-adr-constraints.mjs',
  'scripts/guards/check-main-repo-boundary.mjs',
  'scripts/guards/check-feature-truthfulness.mjs',
  'scripts/guards/check-ci-gates.mjs',
];

const MIN_BYTES = 300;
const errors = [];
const checks = [];

function pass(label) {
  checks.push({ ok: true, label });
}

function fail(label, detail) {
  checks.push({ ok: false, label, detail });
  errors.push(`${label}: ${detail}`);
}

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

// 1. Presence & non-stub check
let missingOrShort = 0;
for (const rel of REQUIRED_FILES) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    fail('file-exists', `Missing required file: ${rel}`);
    missingOrShort++;
    continue;
  }
  const size = fs.statSync(full).size;
  if (size < MIN_BYTES) {
    fail('file-non-stub', `File too short (${size} bytes < ${MIN_BYTES}): ${rel}`);
    missingOrShort++;
  }
}
if (missingOrShort === 0) {
  pass(`All ${REQUIRED_FILES.length} required governance & audit files exist (>= ${MIN_BYTES} bytes)`);
}

// 2. AGENTS.md core references
const agentsPath = path.join(ROOT, 'AGENTS.md');
if (fs.existsSync(agentsPath)) {
  const agents = readText('AGENTS.md');
  const requiredRefs = [
    'PROJECT-CHARTER.md',
    'AGENT-RULES.md',
    'DESIGN-SYSTEM.md',
    'SYSTEM-ARCHITECTURE.md',
    'DRIFT-PREVENTION.md',
    'DECISIONS.md',
  ];
  const missing = requiredRefs.filter((r) => !agents.includes(r));
  if (missing.length > 0) {
    fail('agents-refs', `AGENTS.md missing required references: ${missing.join(', ')}`);
  } else {
    pass(`AGENTS.md references all ${requiredRefs.length} core governance specs`);
  }
}

// 3. DESIGN-SYSTEM.md locked tokens coverage
const designPath = path.join(ROOT, 'design/DESIGN-SYSTEM.md');
if (fs.existsSync(designPath)) {
  const design = readText('design/DESIGN-SYSTEM.md');
  const requiredMarkers = [
    'colors_light:',
    'colors_dark:',
    'typography:',
    'spacing:',
    'radius:',
    'shadows_light:',
    'shadows_dark:',
    'breakpoints:',
    'motion:',
    '--dcm-bg:',
    '--dcm-text:',
    '--dcm-accent:',
    '--dcm-font-sans:',
    '--dcm-font-mono:',
    '--dcm-space-4:',
    '--dcm-radius-md:',
    '--dcm-dur-base:',
    'prefers-reduced-motion',
  ];
  const missing = requiredMarkers.filter((m) => !design.includes(m));
  if (missing.length > 0) {
    fail('design-tokens', `design/DESIGN-SYSTEM.md missing markers: ${missing.join(', ')}`);
  } else {
    pass(`design/DESIGN-SYSTEM.md defines all ${requiredMarkers.length} required token sections & markers`);
  }
}

// 4. UI-COMPONENTS.md 10 active core components (Search retired per ADR-015)
const uiPath = path.join(ROOT, 'design/UI-COMPONENTS.md');
if (fs.existsSync(uiPath)) {
  const ui = readText('design/UI-COMPONENTS.md');
  const requiredComponents = [
    'Button',
    'Navigation',
    'Card',
    'Dialog',
    'Tabs',
    'Dropdown',
    'Code Block',
    'Alert',
    'Table',
    'Footer',
  ];
  const missing = requiredComponents.filter((c) => !new RegExp(`^## \\d+\\. ${c}\\b`, 'm').test(ui));
  if (missing.length > 0) {
    fail('ui-components', `design/UI-COMPONENTS.md missing component headings: ${missing.join(', ')}`);
  } else {
    pass(`design/UI-COMPONENTS.md specifies all ${requiredComponents.length} active core components`);
  }
}

// 5. ADR statuses & template fields
const adrStatuses = ['Proposed', 'Accepted', 'Deprecated', 'Superseded'];
for (const adrFile of ['.governance/DECISIONS.md', 'templates/ADR-TEMPLATE.md']) {
  if (!fs.existsSync(path.join(ROOT, adrFile))) continue;
  const text = readText(adrFile);
  const missing = adrStatuses.filter((s) => !text.includes(s));
  if (missing.length > 0) {
    fail('adr-statuses', `${adrFile} missing statuses: ${missing.join(', ')}`);
  } else {
    pass(`${adrFile} defines all ${adrStatuses.length} ADR statuses`);
  }
}

// 6. Relative markdown link validation across all governance, template, and audit markdown files
const scanFiles = new Set(REQUIRED_FILES.filter((f) => f.endsWith('.md')));
const auditDir = path.join(ROOT, 'audit');
if (fs.existsSync(auditDir)) {
  for (const entry of fs.readdirSync(auditDir)) {
    if (entry.endsWith('.md')) scanFiles.add(`audit/${entry}`);
  }
}

let totalLinks = 0;
let brokenLinks = 0;
const linkRe = /\[[^\]]+\]\(([^)#\s]+)(?:#[^)]*)?\)/g;

for (const rel of scanFiles) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  // Strip fenced code blocks so template examples don't trigger false positives
  const raw = readText(rel).replace(/```[\s\S]*?```/g, '');
  let match;
  while ((match = linkRe.exec(raw)) !== null) {
    const target = match[1];
    if (/^(https?:|mailto:|file:|tel:|data:)/.test(target)) continue;
    if (target.startsWith('/')) continue; // site-absolute URL examples
    totalLinks++;
    const resolved = path.resolve(path.dirname(full), target);
    if (!fs.existsSync(resolved)) {
      fail('broken-link', `${rel} -> ${target} (resolved: ${path.relative(ROOT, resolved)})`);
      brokenLinks++;
    }
  }
}
if (brokenLinks === 0) {
  pass(`All ${totalLinks} relative markdown links across ${scanFiles.size} files resolve cleanly`);
}

// Summary output
console.log('=== Governance Validation Report ===');
for (const c of checks) {
  console.log(`${c.ok ? '[PASS]' : '[FAIL]'} ${c.label}${c.detail ? ` — ${c.detail}` : ''}`);
}
console.log(`---`);
console.log(`Total checks passed: ${checks.filter((c) => c.ok).length} | Errors: ${errors.length}`);

if (errors.length > 0) {
  process.exit(1);
}
