#!/usr/bin/env node
/**
 * Guard 3: Document Structure & Metadata Standards
 * Checks kebab-case filenames, required frontmatter, no body H1, no skipped heading levels, and labeled code fences.
 * Usage: node scripts/guards/check-content-standards.mjs [--content <dir>]
 */
import fs from 'node:fs';
import path from 'node:path';

function arg(flag, fallback) {
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const contentDir = path.resolve(arg('--content', 'src/content'));
const REQUIRED_FIELDS = ['title', 'description', 'lang', 'section', 'order', 'status', 'lastVerified', 'sourceRef', 'sourceHash'];
const VALID_STATUSES = new Set(['implemented', 'partial', 'planned', 'experimental', 'deprecated']);
const KEBAB_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:md|mdx)$/;
const violations = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (/\.(md|mdx)$/i.test(e.name)) checkFile(full, e.name);
  }
}

function checkFile(full, name) {
  const rel = path.relative(contentDir, full).split(path.sep).join('/');
  if (!KEBAB_RE.test(name)) {
    violations.push(`${rel}: filename must be lowercase kebab-case (got "${name}")`);
  }
  const raw = fs.readFileSync(full, 'utf8');
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!fmMatch) {
    violations.push(`${rel}: missing YAML frontmatter block`);
    return;
  }
  const fm = fmMatch[1];
  const body = fmMatch[2];
  const parsed = {};
  for (const line of fm.split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z]+)\s*:\s*(.*)$/);
    if (kv) parsed[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '');
  }
  for (const field of REQUIRED_FIELDS) {
    if (!parsed[field]) violations.push(`${rel}: missing required frontmatter field "${field}"`);
  }
  if (parsed.lang && !['zh-cn', 'en'].includes(parsed.lang)) {
    violations.push(`${rel}: invalid lang "${parsed.lang}" (expected zh-cn | en)`);
  }
  if (parsed.status && !VALID_STATUSES.has(parsed.status)) {
    violations.push(`${rel}: invalid status "${parsed.status}"`);
  }
  if (parsed.lastVerified && !/^\d{4}-\d{2}-\d{2}$/.test(parsed.lastVerified)) {
    violations.push(`${rel}: lastVerified must be YYYY-MM-DD (got "${parsed.lastVerified}")`);
  }

  // Scan body lines for heading hierarchy & code fences
  const lines = body.split(/\r?\n/);
  let inFence = false;
  let lastLevel = 1; // frontmatter title serves as H1
  lines.forEach((line, idx) => {
    const fence = line.match(/^```(.*)$/);
    if (fence) {
      if (!inFence) {
        if (!fence[1].trim()) {
          violations.push(`${rel}:body:${idx + 1}: unlabeled code fence (specify language identifier)`);
        }
        inFence = true;
      } else {
        inFence = false;
      }
      return;
    }
    if (inFence) return;
    const h = line.match(/^(#{1,6})\s+/);
    if (h) {
      const level = h[1].length;
      if (level === 1) {
        violations.push(`${rel}:body:${idx + 1}: body must not contain H1 (#); start at H2 (##)`);
      } else if (level > lastLevel + 1) {
        violations.push(`${rel}:body:${idx + 1}: skipped heading level (H${lastLevel} -> H${level})`);
      }
      lastLevel = level;
    }
  });
}

walk(contentDir);

if (violations.length > 0) {
  console.error(`[FAIL] check-content-standards: ${violations.length} violation(s) found`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}
console.log('[PASS] check-content-standards: filenames, frontmatter, headings, and code fences are valid');
