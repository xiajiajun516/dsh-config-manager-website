#!/usr/bin/env node
/**
 * Dynamic built-output integrity & local subpath HTTP smoke check.
 * Walks EVERY HTML file in dist/, verifies SEO tags, hreflang, canonical URLs,
 * JSON-LD, forbidden strings, resolves EVERY local href/src under BASE_PATH,
 * checks Pagefind bilingual index, and runs HTTP 200 smoke checks.
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const BASE = '/dsh-config-manager-website';

function walkHtml(dir, base = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walkHtml(full, base));
    else if (e.name.endsWith('.html')) out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out.sort();
}

const errors = [];
const requiredAssets = [
  'index.html',
  '404.html',
  'sitemap-index.xml',
  'robots.txt',
  'favicon.svg',
  'pagefind/pagefind.js',
  'pagefind/pagefind-entry.json',
];
for (const rel of requiredAssets) {
  if (!fs.existsSync(path.join(DIST, rel))) errors.push(`MISSING FILE: ${rel}`);
}

const htmlFiles = walkHtml(DIST);
let checkedRefs = 0;

for (const rel of htmlFiles) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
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
  if (rel === 'zh-cn/index.html' || rel === 'en/index.html') {
    if (!html.includes('application/ld+json') || !html.includes('SoftwareApplication')) {
      errors.push(`${rel}: missing SoftwareApplication JSON-LD`);
    }
    if (!html.includes('469') || !html.includes('31') || !html.includes('v0.20.0')) {
      errors.push(`${rel}: missing verified GitHub snapshot metrics`);
    }
  }
  if (rel === 'zh-cn/features/index.html' || rel === 'en/features/index.html') {
    if (!html.includes('<table') || !html.includes('table-scroll')) {
      errors.push(`${rel}: missing responsive Table component`);
    }
  }
  if (rel === 'zh-cn/community/index.html' || rel === 'en/community/index.html') {
    if (!html.includes('star-history-light.svg') || !html.includes('contributors-light.svg')) {
      errors.push(`${rel}: missing real community charts`);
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
    `${BASE}/zh-cn/community/`,
    `${BASE}/en/community/`,
    `${BASE}/zh-cn/docs/introduction/`,
    `${BASE}/en/docs/offline-cli-guide/`,
    `${BASE}/zh-cn/features/sync/`,
    `${BASE}/en/features/migration/`,
    `${BASE}/zh-cn/developers/agent-tools/`,
    `${BASE}/en/developers/contracts-and-formats/`,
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
  console.log(`HTML pages scanned: ${htmlFiles.length} | Local href/src refs verified: ${checkedRefs} | HTTP 200 routes: ${okHttp}/${routes.length} | Errors: ${errors.length}`);
  if (errors.length > 0) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log('[PASS] Built output and subpath HTTP smoke checks passed.');
});
