#!/usr/bin/env node
/**
 * Guard 6: Main Repository Read-Only Boundary
 * Verifies main repo git status is completely clean and website scripts/workflows contain no main-repo mutations.
 * Usage: node scripts/guards/check-main-repo-boundary.mjs [--main-repo <dir>] [--target <dir>]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function arg(flag, fallback) {
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const mainRepo = path.resolve(arg('--main-repo', '../dsh-config-manager'));
const target = path.resolve(arg('--target', '.'));
const violations = [];

if (fs.existsSync(path.join(mainRepo, '.git'))) {
  try {
    const out = execFileSync('git', ['-C', mainRepo, 'status', '--short'], { encoding: 'utf8' }).trim();
    if (out.length > 0) {
      violations.push(`main repository is dirty (${mainRepo}): ${out.replace(/\r?\n/g, '; ')}`);
    }
  } catch (err) {
    violations.push(`unable to verify main repo git status: ${err.message}`);
  }
}

const FORBIDDEN_PATTERNS = [
  { re: /gh\s+repo\s+edit\s+[^\r\n]*dsh-config-manager(?!-website)\b/i, msg: 'forbidden gh repo edit targeting main repo' },
  { re: /homepageUrl\s*[:=]/i, msg: 'forbidden homepageUrl mutation reference in script/workflow' },
  { re: /git\s+push[^\r\n]*dsh-config-manager(?!-website)\.git/i, msg: 'forbidden git push targeting main repo' },
  { re: /rm\s+-rf[^\r\n]*dsh-config-manager(?!-website)\b/i, msg: 'forbidden destructive command targeting main repo' },
];

for (const sub of ['scripts', path.join('.github', 'workflows')]) {
  const dir = path.join(target, sub);
  if (!fs.existsSync(dir)) continue;
  (function walk(p) {
    for (const e of fs.readdirSync(p, { withFileTypes: true })) {
      const full = path.join(p, e.name);
      if (e.isDirectory()) walk(full);
      else if (/\.(mjs|js|ts|yml|yaml|sh|ps1)$/i.test(e.name)) {
        // Avoid self-matching regex literals in this guard file
        if (path.resolve(full) === path.resolve(import.meta.filename || '')) continue;
        const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
        lines.forEach((line, idx) => {
          for (const pat of FORBIDDEN_PATTERNS) {
            if (pat.re.test(line)) {
              violations.push(`${path.relative(target, full)}:${idx + 1}: ${pat.msg}`);
            }
          }
        });
      }
    }
  })(dir);
}

if (violations.length > 0) {
  console.error(`[FAIL] check-main-repo-boundary: ${violations.length} violation(s) found`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}
console.log('[PASS] check-main-repo-boundary: main repo clean and zero forbidden write patterns detected');
