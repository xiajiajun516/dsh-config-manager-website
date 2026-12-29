#!/usr/bin/env node
/**
 * Guard 5: ADR Integrity & Technology Stack Lock
 * Verifies every ADR has all 10 required fields, valid status, sequential IDs (no deleted ADRs),
 * and rejects unapproved core frameworks/styling stacks in package.json.
 * Usage: node scripts/guards/check-adr-constraints.mjs [--decisions <file>] [--pkg <file>]
 */
import fs from 'node:fs';
import path from 'node:path';

function arg(flag, fallback) {
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const decisionsPath = path.resolve(arg('--decisions', '.governance/DECISIONS.md'));
const pkgPath = arg('--pkg', null);

const REQUIRED_FIELDS = [
  'Decision ID', 'Title', 'Date', 'Status', 'Context',
  'Alternatives Considered', 'Final Decision', 'Rationale',
  'Impact Scope', 'Conditions for Re-evaluation',
];
const VALID_STATUSES = new Set(['Proposed', 'Accepted', 'Deprecated', 'Superseded']);
const BANNED_PACKAGES = [
  'next', 'nuxt', 'gatsby', 'docusaurus', '@docusaurus/core',
  'vitepress', 'vue', 'svelte', 'tailwindcss', '@astrojs/starlight',
  'styled-components', '@emotion/react',
];

const violations = [];

if (!fs.existsSync(decisionsPath)) {
  violations.push(`missing decisions log: ${decisionsPath}`);
} else {
  const txt = fs.readFileSync(decisionsPath, 'utf8');
  const sections = txt.split(/^## (ADR-\d+):/m);
  const ids = [];
  for (let i = 1; i < sections.length; i += 2) {
    const id = sections[i];
    const body = sections[i + 1] || '';
    ids.push(Number(id.slice(4)));
    for (const field of REQUIRED_FIELDS) {
      if (!new RegExp(`\\*\\*${field}\\*\\*\\s*:`).test(body)) {
        violations.push(`${id}: missing required field "${field}"`);
      }
    }
    const statusMatch = body.match(/\*\*Status\*\*\s*:\s*`?([A-Za-z]+)`?/);
    if (!statusMatch || !VALID_STATUSES.has(statusMatch[1])) {
      violations.push(`${id}: invalid or missing status "${statusMatch ? statusMatch[1] : ''}"`);
    }
  }
  if (ids.length === 0) {
    violations.push('no ADR entries found in DECISIONS.md');
  } else {
    ids.sort((a, b) => a - b);
    for (let expected = 1; expected <= ids[ids.length - 1]; expected++) {
      if (!ids.includes(expected)) {
        violations.push(`missing ADR-${String(expected).padStart(3, '0')} (historical ADRs must never be deleted)`);
      }
    }
  }
}

if (pkgPath && fs.existsSync(path.resolve(pkgPath))) {
  const pkg = JSON.parse(fs.readFileSync(path.resolve(pkgPath), 'utf8'));
  const allDeps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  for (const banned of BANNED_PACKAGES) {
    if (Object.prototype.hasOwnProperty.call(allDeps, banned)) {
      violations.push(`unapproved core dependency "${banned}" in ${pkgPath} (requires Accepted ADR)`);
    }
  }
}

if (violations.length > 0) {
  console.error(`[FAIL] check-adr-constraints: ${violations.length} violation(s) found`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}
console.log('[PASS] check-adr-constraints: ADR ledger complete, sequential, and stack lock intact');
