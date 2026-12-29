#!/usr/bin/env node
/**
 * Guard 8: CI Quality Thresholds & No-Bypass Policy
 * Rejects continue-on-error masking, permissions: write-all, missing CI gates, and ungated deploys.
 * Usage: node scripts/guards/check-ci-gates.mjs [--workflows <dir>]
 */
import fs from 'node:fs';
import path from 'node:path';

function arg(flag, fallback) {
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const workflowsDir = path.resolve(arg('--workflows', '.github/workflows'));
const violations = [];

if (!fs.existsSync(workflowsDir)) {
  console.log(`[PASS] check-ci-gates: no workflows directory yet (${workflowsDir})`);
  process.exit(0);
}

const files = fs.readdirSync(workflowsDir).filter((f) => /\.(yml|yaml)$/i.test(f));

for (const file of files) {
  const full = path.join(workflowsDir, file);
  const txt = fs.readFileSync(full, 'utf8');

  if (/continue-on-error\s*:\s*true/i.test(txt)) {
    violations.push(`${file}: forbidden "continue-on-error: true" bypasses CI gates`);
  }
  if (/permissions\s*:\s*write-all/i.test(txt)) {
    violations.push(`${file}: forbidden "permissions: write-all" violates least-privilege policy`);
  }
  if (/deploy-pages/i.test(txt) && !/^\s+needs\s*:/m.test(txt)) {
    violations.push(`${file}: GitHub Pages deploy job must declare "needs:" gated behind verification`);
  }
  for (const line of txt.split(/\r?\n/)) {
    const usesMatch = /^\s*-?\s*uses\s*:\s*([^\s#]+)/.exec(line);
    if (!usesMatch) continue;
    const ref = usesMatch[1];
    if (ref.startsWith('./')) continue;
    if (!/^[^@\s]+@[0-9a-f]{40}$/i.test(ref)) {
      violations.push(`${file}: action "${ref}" must be pinned to a full 40-character commit SHA`);
    }
  }
  if (/deploy-pages/i.test(txt)) {
    const topPermissions = /^permissions:\s*\n((?:[ \t]+[^\n]*\n?)*)/m.exec(txt);
    if (topPermissions && /\b(?:pages|id-token)\s*:\s*write\b/i.test(topPermissions[1])) {
      violations.push(
        `${file}: "pages: write" and "id-token: write" must be scoped to the dedicated deploy job (least privilege)`
      );
    }
  }
  if (/^ci\.(yml|yaml)$/i.test(file)) {
    const required = ['check-governance', 'lint', 'typecheck', 'build', 'test', 'check-bilingual-parity', 'check-design-tokens'];
    for (const gate of required) {
      if (!txt.includes(gate)) {
        violations.push(`${file}: CI workflow missing mandatory gate "${gate}"`);
      }
    }
  }
}

if (violations.length > 0) {
  console.error(`[FAIL] check-ci-gates: ${violations.length} violation(s) found`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}
console.log(`[PASS] check-ci-gates: verified ${files.length} workflow file(s)`);
