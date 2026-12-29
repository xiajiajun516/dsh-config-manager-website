#!/usr/bin/env node
/**
 * G8 External Link & External Resource Checker
 * Extracts absolute external http(s) links from built dist/ HTML, verifies each resolves
 * (2xx/3xx after redirects), and fails when pages reference third-party subresources.
 * Usage: node scripts/check-external-links.mjs [--dist <dir>] [--json <file>]
 *        [--concurrency <n>] [--timeout <ms>]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function arg(flag, fallback) {
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const DIST = path.resolve(arg('--dist', path.join(ROOT, 'dist')));
const JSON_OUT = arg('--json', '');
const CONCURRENCY = Math.max(1, Number(arg('--concurrency', '6')) || 6);
const TIMEOUT_MS = Math.max(1000, Number(arg('--timeout', '15000')) || 15000);
const MAX_RETRIES = 2;
const SELF_ORIGIN = 'https://xiajiajun516.github.io';
const SELF_BASE = `${SELF_ORIGIN}/dsh-config-manager-website/`;

if (!fs.existsSync(DIST)) {
  console.error(`[FAIL] check-external-links: dist directory not found: ${DIST} (run "npm run build" first)`);
  process.exit(1);
}

function walk(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, base, out);
    else out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

function isSelf(url) {
  return url === SELF_ORIGIN || url.startsWith(SELF_BASE);
}

const htmlFiles = walk(DIST).filter((file) => file.endsWith('.html')).sort();
const externalLinks = new Map();
const externalResources = new Map();

for (const rel of htmlFiles) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf8');

  for (const match of html.matchAll(/\b(href|src)\s*=\s*"([^"]+)"/gi)) {
    const url = match[2].trim();
    if (!/^https?:\/\//i.test(url) || isSelf(url)) continue;
    if (!externalLinks.has(url)) externalLinks.set(url, new Set());
    externalLinks.get(url).add(rel);
  }

  for (const tag of html.match(/<(?:script|img|iframe|source|video|audio|link)\b[^>]*>/gi) ?? []) {
    const isLinkTag = /^<link\b/i.test(tag);
    const relAttr = (/\brel\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1] ?? '').toLowerCase();
    if (isLinkTag && (relAttr === 'canonical' || relAttr === 'alternate')) continue;
    const attr = /\b(?:src|href)\s*=\s*"([^"]+)"/i.exec(tag)?.[1]?.trim() ?? '';
    if (!/^https?:\/\//i.test(attr) || isSelf(attr)) continue;
    if (!externalResources.has(attr)) externalResources.set(attr, new Set());
    externalResources.get(attr).add(rel);
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function checkUrl(url) {
  let lastError = '';
  let lastStatus = null;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url, {
        redirect: 'follow',
        headers: {
          'user-agent': 'dsh-config-manager-website-link-check/1.0',
          accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
        },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      lastStatus = response.status;
      try {
        await response.body?.cancel();
      } catch {
        /* body already consumed or unavailable */
      }
      if (response.status === 429 || response.status >= 500) {
        lastError = `HTTP ${response.status}`;
        if (attempt < MAX_RETRIES) {
          await sleep(1000 * (attempt + 1));
          continue;
        }
        return { url, ok: false, status: response.status, error: lastError, finalUrl: response.url };
      }
      return {
        url,
        ok: response.status >= 200 && response.status < 400,
        status: response.status,
        finalUrl: response.url,
      };
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      if (attempt < MAX_RETRIES) {
        await sleep(800 * (attempt + 1));
        continue;
      }
    }
  }
  return { url, ok: false, status: lastStatus, error: lastError };
}

const urls = [...externalLinks.keys()].sort();
const results = new Array(urls.length);
let cursor = 0;
async function worker() {
  while (cursor < urls.length) {
    const index = cursor++;
    results[index] = await checkUrl(urls[index]);
  }
}
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, Math.max(1, urls.length)) }, () => worker()));

const failed = results.filter((result) => !result.ok);
const resourceList = [...externalResources].map(([url, pages]) => ({ url, pages: [...pages].sort() }));
const report = {
  generatedAt: new Date().toISOString(),
  htmlPages: htmlFiles.length,
  uniqueExternalLinks: urls.length,
  passed: results.length - failed.length,
  failed: failed.length,
  externalResources: resourceList,
  brokenLinks: failed,
  results,
};

if (JSON_OUT) {
  const outPath = path.resolve(JSON_OUT);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
}

console.log('=== External Link & Resource Check ===');
console.log(
  `HTML pages: ${htmlFiles.length} | Unique external links: ${urls.length} | Passed: ${report.passed} | Failed: ${failed.length} | External subresources: ${resourceList.length}`
);
for (const resource of resourceList) {
  console.log(`[FAIL] external subresource: ${resource.url} (used on ${resource.pages.join(', ')})`);
}
for (const failure of failed) {
  console.log(`[FAIL] ${failure.status ?? 'ERR'} ${failure.url}${failure.error ? ` - ${failure.error}` : ''}`);
}

if (failed.length > 0 || resourceList.length > 0) {
  console.error(`[FAIL] check-external-links: ${failed.length + resourceList.length} issue(s) found`);
  process.exit(1);
}
console.log('[PASS] External links resolve and the site references zero third-party subresources.');
