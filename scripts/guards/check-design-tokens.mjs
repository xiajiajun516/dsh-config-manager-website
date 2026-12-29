#!/usr/bin/env node
/**
 * Guard 1: Design Token Enforcement
 * Rejects raw #hex, rgb(), rgba(), hsl(), hsla() color literals outside tokens.css.
 * Usage: node scripts/guards/check-design-tokens.mjs [--target <dir>]
 */
import fs from 'node:fs';
import path from 'node:path';

function arg(flag, fallback) {
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const target = path.resolve(arg('--target', 'src'));
const violations = [];

const RAW_COLOR_RE = /(?<![a-zA-Z0-9_-])(?:#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b|\b(?:rgba?|hsla?)\s*\()/g;

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', 'dist', '.astro'].includes(entry.name)) continue;
      walk(full);
    } else if (/\.(css|astro)$/i.test(entry.name)) {
      if (entry.name.toLowerCase() === 'tokens.css') continue;
      inspectFile(full);
    }
  }
}

function stripCssComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '');
}

function inspectFile(file) {
  const content = fs.readFileSync(file, 'utf8');
  let blocks = [content];
  if (file.endsWith('.astro')) {
    const styles = [...content.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
    const inlineStyles = [...content.matchAll(/style\s*=\s*["']([^"']*)["']/gi)].map((m) => m[1]);
    blocks = [...styles, ...inlineStyles];
  }
  for (const block of blocks) {
    const clean = stripCssComments(block);
    const lines = clean.split(/\r?\n/);
    lines.forEach((line, idx) => {
      // Allow explicit token definitions only in tokens.css (already skipped)
      const matches = [...line.matchAll(RAW_COLOR_RE)];
      if (matches.length > 0) {
        violations.push(`${path.relative(target, file)}:${idx + 1}: forbidden raw color literal "${matches[0][0]}" (use var(--dcm-*))`);
      }
    });
  }
}

walk(target);

if (violations.length > 0) {
  console.error(`[FAIL] check-design-tokens: ${violations.length} violation(s) found`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}
console.log(`[PASS] check-design-tokens: 0 raw color violations under ${target}`);
