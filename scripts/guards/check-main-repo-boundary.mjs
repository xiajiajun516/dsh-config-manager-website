#!/usr/bin/env node
/**
 * Guard 6: Main Repository Read-Only Boundary
 * Verifies main repo has NO unapproved modifications (optionally diffing against a recorded
 * concurrent-external-session baseline JSON with SHA-256 diff hashes) and website scripts/workflows
 * contain zero forbidden main-repo write patterns.
 *
 * Usage:
 *   node scripts/guards/check-main-repo-boundary.mjs [--main-repo <dir>] [--target <dir>] [--baseline <file>]
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function arg(flag, fallback) {
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const mainRepo = path.resolve(arg('--main-repo', '../dsh-config-manager'));
const target = path.resolve(arg('--target', '.'));
const baselineArg = arg('--baseline', null);
const baselinePath = baselineArg ? path.resolve(baselineArg) : null;
const violations = [];
const notes = [];

function computeEntryHash(repoDir, status, filePath) {
  let payload;
  if (status === '??') {
    const abs = path.join(repoDir, filePath);
    payload = fs.existsSync(abs) && fs.statSync(abs).isFile() ? fs.readFileSync(abs) : Buffer.from(filePath);
  } else {
    payload = execFileSync('git', ['-C', repoDir, 'diff', 'HEAD', '--', filePath]);
  }
  return crypto.createHash('sha256').update(payload).digest('hex');
}

if (fs.existsSync(path.join(mainRepo, '.git'))) {
  try {
    const out = execFileSync('git', ['-C', mainRepo, 'status', '--porcelain=v1'], { encoding: 'utf8' });
    const lines = out.split(/\r?\n/).filter(Boolean);

    if (baselinePath && fs.existsSync(baselinePath)) {
      const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
      const allowed = new Map((baseline.entries || []).map((e) => [e.path, e]));
      const seenPaths = new Set();

      for (const line of lines) {
        const status = line.slice(0, 2);
        const filePath = line.slice(3);
        seenPaths.add(filePath);
        const expected = allowed.get(filePath);
        if (!expected) {
          violations.push(`new dirty file outside external baseline (${mainRepo}): ${status} ${filePath}`);
          continue;
        }
        const liveHash = computeEntryHash(mainRepo, status, filePath);
        if (expected.status !== status || expected.diffSha256 !== liveHash) {
          violations.push(
            `external baseline file changed (${mainRepo}): ${filePath} (expected ${expected.status}/${expected.diffSha256.slice(0, 12)}, got ${status}/${liveHash.slice(0, 12)})`,
          );
        } else {
          notes.push(`acknowledged external baseline file unchanged: ${filePath}`);
        }
      }

      for (const [bPath] of allowed) {
        if (!seenPaths.has(bPath)) {
          notes.push(`external baseline file resolved/committed externally: ${bPath}`);
        }
      }
    } else if (lines.length > 0) {
      violations.push(`main repository is dirty (${mainRepo}): ${lines.map((l) => l.trim()).join('; ')}`);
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
const noteSummary = notes.length > 0 ? ` (${notes.length} baseline note(s))` : '';
console.log(`[PASS] check-main-repo-boundary: no unauthorized main-repo changes and zero forbidden write patterns${noteSummary}`);
