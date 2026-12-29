#!/usr/bin/env node
/**
 * Guard 2: Bilingual Completeness & Parity
 * Enforces 1:1 zh-cn <-> en content files, matching sourceHash, and matching UI dictionary keys.
 * Usage: node scripts/guards/check-bilingual-parity.mjs [--content <dir>] [--i18n <file>]
 */
import fs from 'node:fs';
import path from 'node:path';

function arg(flag, fallback) {
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const contentDir = path.resolve(arg('--content', 'src/content'));
const i18nFile = arg('--i18n', null);
const violations = [];

function listRelativeMd(dir, base = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...listRelativeMd(full, base));
    else if (/\.(md|mdx)$/i.test(e.name)) out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out.sort();
}

function readFrontmatterField(file, key) {
  const txt = fs.readFileSync(file, 'utf8');
  const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const line = m[1].match(new RegExp(`^${key}\\s*:\\s*["']?([^"'\\r\\n]+)["']?\\s*$`, 'm'));
  return line ? line[1].trim() : null;
}

if (fs.existsSync(contentDir)) {
  const collections = fs.readdirSync(contentDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  for (const col of collections) {
    const zhDir = path.join(contentDir, col, 'zh-cn');
    const enDir = path.join(contentDir, col, 'en');
    const zhFiles = new Set(listRelativeMd(zhDir));
    const enFiles = new Set(listRelativeMd(enDir));
    for (const f of zhFiles) {
      if (!enFiles.has(f)) violations.push(`missing English translation: ${col}/en/${f} (paired with ${col}/zh-cn/${f})`);
    }
    for (const f of enFiles) {
      if (!zhFiles.has(f)) violations.push(`missing Chinese translation: ${col}/zh-cn/${f} (paired with ${col}/en/${f})`);
    }
    for (const f of zhFiles) {
      if (!enFiles.has(f)) continue;
      const zhHash = readFrontmatterField(path.join(zhDir, f), 'sourceHash');
      const enHash = readFrontmatterField(path.join(enDir, f), 'sourceHash');
      if (!zhHash || !enHash || zhHash !== enHash) {
        violations.push(`sourceHash mismatch/missing for ${col}/${f}: zh-cn="${zhHash}" vs en="${enHash}"`);
      }
    }
  }
}

function extractLocaleKeys(text, localeKey) {
  const startRe = new RegExp(`['"]${localeKey}['"]\\s*:\\s*\\{`);
  const match = startRe.exec(text);
  if (!match) return null;
  let i = match.index + match[0].length;
  let depth = 1;
  while (i < text.length && depth > 0) {
    if (text[i] === '{') depth++;
    else if (text[i] === '}') depth--;
    i++;
  }
  const body = text.slice(match.index + match[0].length, i - 1);
  const keys = new Map();
  const entryRe = /['"]([a-zA-Z0-9_.-]+)['"]\s*:\s*(['"])((?:\\.|(?!\2)[\s\S])*)\2/g;
  let m;
  while ((m = entryRe.exec(body)) !== null) keys.set(m[1], m[3].trim());
  return keys;
}

if (i18nFile && fs.existsSync(path.resolve(i18nFile))) {
  const txt = fs.readFileSync(path.resolve(i18nFile), 'utf8');
  const zh = extractLocaleKeys(txt, 'zh-cn');
  const en = extractLocaleKeys(txt, 'en');
  if (!zh || !en) {
    violations.push(`i18n file missing 'zh-cn' or 'en' dictionary object: ${i18nFile}`);
  } else {
    for (const [k, v] of zh) {
      if (!en.has(k)) violations.push(`missing 'en' UI key: "${k}"`);
      if (!v) violations.push(`empty 'zh-cn' UI value for key: "${k}"`);
    }
    for (const [k, v] of en) {
      if (!zh.has(k)) violations.push(`missing 'zh-cn' UI key: "${k}"`);
      if (!v) violations.push(`empty 'en' UI value for key: "${k}"`);
    }
  }
}

if (violations.length > 0) {
  console.error(`[FAIL] check-bilingual-parity: ${violations.length} violation(s) found`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}
console.log('[PASS] check-bilingual-parity: all checked locales and keys are symmetric');
