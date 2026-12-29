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
  if (/actions\/deploy-pages@/.test(txt) && !/^\s+needs\s*:/m.test(txt)) {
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
  if (/actions\/deploy-pages@/.test(txt)) {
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

  // A push made with the repository GITHUB_TOKEN does not trigger push-based workflows (GitHub docs).
  // A workflow that pushes with git must either open a PR or dispatch the deploy workflow explicitly.
  if (/\bgit\s+push\b/.test(txt) && !/\bgh\s+pr\s+create\b/.test(txt)) {
    const dispatchesDeploy =
      /\bgh\s+workflow\s+run\s+deploy-pages(?:\.yml)?\b/.test(txt) ||
      /actions\/workflows\/deploy-pages\.ya?ml\/dispatches\b/.test(txt);
    if (!dispatchesDeploy) {
      violations.push(
        `${file}: workflow pushes with git but neither opens a PR nor dispatches deploy-pages (a GITHUB_TOKEN push does not trigger workflows)`,
      );
    }
    if (!/^[ \t]+actions\s*:\s*write\b/m.test(txt)) {
      violations.push(`${file}: dispatching deploy-pages requires "actions: write" permission`);
    }
  }

  // Verification checkouts must not leave the token persisted in the workspace (sync keeps credentials to push).
  if (!/^sync/i.test(file) && /actions\/checkout@/.test(txt) && !/persist-credentials\s*:\s*false\b/.test(txt)) {
    violations.push(`${file}: checkout must set "persist-credentials: false" (verify job token-leak hardening)`);
  }
}

if (violations.length > 0) {
  console.error(`[FAIL] check-ci-gates: ${violations.length} violation(s) found`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}
console.log(`[PASS] check-ci-gates: verified ${files.length} workflow file(s)`);
