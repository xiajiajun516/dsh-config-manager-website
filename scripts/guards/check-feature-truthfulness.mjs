#!/usr/bin/env node
/**
 * Guard 7: Feature & Metric Truthfulness Check
 * Blocks placeholders, unverified Discord links (only upstream-verified invite
 * https://discord.gg/bQRM3YVTKw is allowlisted per ADR-016), unapproved npm download badges/APIs,
 * known upstream README drift ("5 model tools"), and claiming Planned features as Implemented.
 * Usage: node scripts/guards/check-feature-truthfulness.mjs [--target <dir>]
 */
import fs from 'node:fs';
import path from 'node:path';

function arg(flag, fallback) {
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const target = path.resolve(arg('--target', 'src'));
const violations = [];

const RULES = [
  { re: /\b(?:TODO|TBD|FIXME|lorem ipsum)\b/i, msg: 'unresolved placeholder text' },
  { re: /discord\.com\/invite\/|discord\.gg\/(?!bQRM3YVTKw(?:$|[\s"'`<>)\],.;]))/i, msg: 'unverified Discord link prohibited' },
  { re: /img\.shields\.io\/npm\/(?:dm|dw|dt)\/|api\.npmjs\.org\/downloads/i, msg: 'npm download stats disabled in Phase 1–6' },
  { re: /\b5\s+(?:model|agent)\s+tools\b|5\s*个(?:模型|agent)\s*工具/i, msg: 'stale upstream count: actually 9 model tools in src/core/model-tools.ts' },
  { re: /(?:streaming\s+sync|schema\s+v2\s+migration)[^\r\n]{0,40}\b(?:implemented|shipped|available\s+now)\b/i, msg: 'cannot describe Planned feature as Implemented/shipped' },
];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (['node_modules', 'dist', '.astro'].includes(e.name)) continue;
      walk(full);
    } else if (/\.(md|mdx|astro|ts|tsx|json)$/i.test(e.name)) {
      const txt = fs.readFileSync(full, 'utf8');
      const lines = txt.split(/\r?\n/);
      lines.forEach((line, idx) => {
        for (const r of RULES) {
          if (r.re.test(line)) {
            violations.push(`${path.relative(target, full)}:${idx + 1}: ${r.msg}`);
          }
        }
      });
    }
  }
}

walk(target);

if (violations.length > 0) {
  console.error(`[FAIL] check-feature-truthfulness: ${violations.length} violation(s) found`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}
console.log('[PASS] check-feature-truthfulness: zero fabricated links, banned stats, placeholders, or stale claims');
