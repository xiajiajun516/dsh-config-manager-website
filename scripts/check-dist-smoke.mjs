#!/usr/bin/env node
/**
 * Built-output integrity & local subpath HTTP smoke check.
 * Verifies SEO tags, hreflang, canonical URLs, JSON-LD, forbidden strings,
 * resolves every local href/src inside dist/ under BASE_PATH, and serves HTTP 200 checks.
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const BASE = '/dsh-config-manager-website';

const expected = [
  'index.html',
  '404.html',
  'sitemap-index.xml',
  'robots.txt',
  'favicon.svg',
  'pagefind/pagefind.js',
  'pagefind/pagefind-entry.json',
  'zh-cn/index.html',
  'en/index.html',
  'zh-cn/features/index.html',
  'en/features/index.html',
  'zh-cn/docs/quick-start/index.html',
  'en/docs/quick-start/index.html',
  'zh-cn/features/backup-restore/index.html',
  'en/features/backup-restore/index.html',
  'zh-cn/developers/architecture-overview/index.html',
  'en/developers/architecture-overview/index.html',
];

const errors = [];
for (const rel of expected) {
  if (!fs.existsSync(path.join(DIST, rel))) errors.push(`MISSING FILE: ${rel}`);
}

const htmlFiles = expected.filter((f) => f.endsWith('.html'));
let checkedRefs = 0;

for (const rel of htmlFiles) {
  const full = path.join(DIST, rel);
  if (!fs.existsSync(full)) continue;
  const html = fs.readFileSync(full, 'utf8');

  if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`${rel}: missing <title>`);
  if (rel !== '404.html' && !/<meta name="description" content="[^"]+"/.test(html)) {
    errors.push(`${rel}: missing meta description`);
  }
  if (rel !== 'index.html' && rel !== '404.html') {
    if (!/<link rel="canonical" href="https:\/\/xiajiajun516\.github\.io\/dsh-config-manager-website\//.test(html)) {
      errors.push(`${rel}: missing or invalid canonical URL`);
    }
    if (!html.includes('hreflang="zh-CN"') || !html.includes('hreflang="en"') || !html.includes('hreflang="x-default"')) {
      errors.push(`${rel}: missing hreflang trio`);
    }
    if (!/<html lang="(zh-CN|en)"/.test(html)) errors.push(`${rel}: missing <html lang>`);
  }
  if (rel === 'zh-cn/features/index.html' || rel === 'en/features/index.html') {
    if (!html.includes('<table') || !html.includes('table-scroll')) {
      errors.push(`${rel}: missing responsive Table component markup`);
    }
  }
  if (rel.includes('/docs/quick-start/') || rel.includes('/features/backup-restore/') || rel.includes('/developers/architecture-overview/')) {
    if (!html.includes('<aside') || !html.includes('dcm-toc') || !html.includes('aria-current="page"')) {
      errors.push(`${rel}: missing DocsLayout sidebar/TOC/active markers`);
    }
  }
  if (rel === 'zh-cn/index.html' || rel === 'en/index.html') {
    if (!html.includes('application/ld+json') || !html.includes('SoftwareApplication')) {
      errors.push(`${rel}: missing SoftwareApplication JSON-LD`);
    }
    if (!html.includes('469') || !html.includes('31') || !html.includes('v0.20.0')) {
      errors.push(`${rel}: missing verified GitHub snapshot metrics`);
    }
  }
  if (/discord\.gg|discord\.com\/invite|img\.shields\.io\/npm\/dm|5 model tools/i.test(html)) {
    errors.push(`${rel}: forbidden string detected`);
  }

  const refRe = /(?:href|src)="(\/dsh-config-manager-website\/[^"#?]*)/g;
  let m;
  while ((m = refRe.exec(html)) !== null) {
    checkedRefs++;
    const refUrl = m[1];
    const sub = refUrl.slice(BASE.length).replace(/^\/+/, '');
    let candidate = path.join(DIST, sub);
    if (sub === '' || refUrl.endsWith('/')) candidate = path.join(candidate, 'index.html');
    if (!fs.existsSync(candidate)) errors.push(`${rel}: broken local ref ${refUrl}`);
  }
}

// Verify Pagefind bilingual index isolation metadata
const pfEntryPath = path.join(DIST, 'pagefind', 'pagefind-entry.json');
if (fs.existsSync(pfEntryPath)) {
  const pfEntry = JSON.parse(fs.readFileSync(pfEntryPath, 'utf8'));
  const langs = Object.keys(pfEntry.languages || {});
  if (!langs.includes('en') || !langs.includes('zh-cn')) {
    errors.push(`pagefind-entry.json missing expected languages (got: ${langs.join(', ')})`);
  }
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (!urlPath.startsWith(BASE)) {
    res.statusCode = 404;
    res.end('outside base');
    return;
  }
  const sub = urlPath.slice(BASE.length).replace(/^\/+/, '');
  let file = path.join(DIST, sub);
  if (sub === '' || urlPath.endsWith('/')) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) {
    res.statusCode = 404;
    res.end('not found');
    return;
  }
  res.statusCode = 200;
  res.end(fs.readFileSync(file));
});

server.listen(0, '127.0.0.1', async () => {
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  const routes = [
    `${BASE}/`,
    `${BASE}/zh-cn/`,
    `${BASE}/en/`,
    `${BASE}/zh-cn/features/`,
    `${BASE}/en/features/`,
    `${BASE}/zh-cn/docs/quick-start/`,
    `${BASE}/en/docs/quick-start/`,
    `${BASE}/zh-cn/features/backup-restore/`,
    `${BASE}/en/features/backup-restore/`,
    `${BASE}/zh-cn/developers/architecture-overview/`,
    `${BASE}/en/developers/architecture-overview/`,
    `${BASE}/pagefind/pagefind.js`,
    `${BASE}/sitemap-index.xml`,
    `${BASE}/robots.txt`,
    `${BASE}/favicon.svg`,
  ];
  let okHttp = 0;
  for (const r of routes) {
    const resp = await fetch(`http://127.0.0.1:${port}${r}`);
    if (resp.status !== 200) errors.push(`HTTP ${resp.status} on ${r}`);
    else okHttp++;
  }
  server.close();
  console.log('=== Dist Integrity & HTTP Smoke Check ===');
  console.log(`Files checked: ${expected.length} | Local href/src refs verified: ${checkedRefs} | HTTP 200 routes: ${okHttp}/${routes.length} | Errors: ${errors.length}`);
  if (errors.length > 0) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log('[PASS] Built output and subpath HTTP smoke checks passed.');
});
