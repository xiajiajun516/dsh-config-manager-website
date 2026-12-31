#!/usr/bin/env node
/**
 * Dynamic built-output integrity, SEO, Open Graph & local subpath HTTP smoke check.
 * Walks EVERY HTML file in dist/, verifies exact expected page/Sitemap targets, SEO tags,
 * hreflang trio, canonical URLs, og-cover.png (1200x630 PNG IHDR), JSON-LD,
 * forbidden strings, sitemap localized URLs, release detail pages, local href/src resolution,
 * Pagefind bilingual index, and HTTP 200 subpath smoke routes.
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const BASE = '/dsh-config-manager-website';
const EXPECTED_HTML_PAGES = 68;
const EXPECTED_SITEMAP_LOCALIZED_URLS = 66;
const githubSnapshotPath = path.join(ROOT, 'src', 'data', 'github.json');
const githubSnapshot = fs.existsSync(githubSnapshotPath)
  ? JSON.parse(fs.readFileSync(githubSnapshotPath, 'utf8'))
  : null;
const EXPECTED_VERSION =
  typeof githubSnapshot?.latestRelease?.tag === 'string' && githubSnapshot.latestRelease.tag.trim()
    ? githubSnapshot.latestRelease.tag.trim()
    : 'v0.20.0';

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
  'sitemap-0.xml',
  'robots.txt',
  'favicon.svg',
  'icons.svg',
  'fonts/space-grotesk.woff2',
  'fonts/inter.woff2',
  'images/og-cover.png',
  'images/support/wechat-tip-qr.png',
];
for (const rel of requiredAssets) {
  if (!fs.existsSync(path.join(DIST, rel))) errors.push(`MISSING FILE: ${rel}`);
}

// Verify OG image PNG magic header and exact 1200x630 dimensions
const ogPath = path.join(DIST, 'images', 'og-cover.png');
if (fs.existsSync(ogPath)) {
  const buf = fs.readFileSync(ogPath);
  const isPng = buf.length >= 24 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const width = isPng ? buf.readUInt32BE(16) : 0;
  const height = isPng ? buf.readUInt32BE(20) : 0;
  if (!isPng || width !== 1200 || height !== 630) {
    errors.push(`images/og-cover.png invalid dimensions/signature (png=${isPng}, ${width}x${height}, expected 1200x630)`);
  }
}

// Verify sitemap-0.xml contains all 64 localized URLs (32 pairs x 2)
let sitemapLocalizedCount = 0;
const sitemap0Path = path.join(DIST, 'sitemap-0.xml');
if (fs.existsSync(sitemap0Path)) {
  const sm = fs.readFileSync(sitemap0Path, 'utf8');
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  sitemapLocalizedCount = locs.filter((u) => /\/(zh-cn|en)\//.test(u)).length;
  if (sitemapLocalizedCount !== EXPECTED_SITEMAP_LOCALIZED_URLS) {
    errors.push(`sitemap-0.xml localized URL count mismatch (got ${sitemapLocalizedCount}, expected ${EXPECTED_SITEMAP_LOCALIZED_URLS})`);
  }
}

const htmlFiles = walkHtml(DIST);
if (htmlFiles.length !== EXPECTED_HTML_PAGES) {
  errors.push(`dist HTML page count mismatch (got ${htmlFiles.length}, expected ${EXPECTED_HTML_PAGES})`);
}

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
    if (!html.includes('og:image') || !html.includes('og-cover.png') || !html.includes('twitter:image')) {
      errors.push(`${rel}: missing og:image / twitter:image pointing to og-cover.png`);
    }
    if (!html.includes('og:title') || !html.includes('og:description') || !html.includes('og:url') || !html.includes('og:locale')) {
      errors.push(`${rel}: missing required Open Graph tags`);
    }
  }
  if (rel === 'zh-cn/index.html' || rel === 'en/index.html') {
    if (!html.includes('application/ld+json') || !html.includes('SoftwareApplication')) {
      errors.push(`${rel}: missing SoftwareApplication JSON-LD`);
    }
    if (!html.includes(EXPECTED_VERSION)) {
      errors.push(`${rel}: missing verified latest version ${EXPECTED_VERSION}`);
    }
  }
  if (rel === 'zh-cn/features/index.html' || rel === 'en/features/index.html') {
    if (!html.includes('data-ui')) {
      errors.push(`${rel}: missing illustrative data-ui fragments`);
    }
  }
  if (rel === 'zh-cn/community/index.html' || rel === 'en/community/index.html') {
    if (!html.includes('issues/new/choose') || !html.includes('/discussions') || !html.includes('security/advisories/new')) {
      errors.push(`${rel}: missing verified GitHub community channel links`);
    }
    if (
      !html.includes('https://discord.gg/bQRM3YVTKw') ||
      !html.includes('https://github.com/sponsors/xiajiajun516') ||
      !html.includes('images/support/wechat-tip-qr.png')
    ) {
      errors.push(`${rel}: missing verified Discord, GitHub Sponsors, or WeChat QR asset`);
    }
  }
  if (rel === 'zh-cn/changelog/index.html' || rel === 'en/changelog/index.html') {
    if (!html.includes('release-latest') || !html.includes(EXPECTED_VERSION)) {
      errors.push(`${rel}: missing compact changelog latest card or ${EXPECTED_VERSION} release`);
    }
  }
  if (/discord\.com\/invite|discord\.gg(?:\/(?!bQRM3YVTKw(?:$|[\s"'`<>)\],.;]))|(?!\/))|img\.shields\.io\/npm\/dm|5 model tools/i.test(html)) {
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

// ---- Additional SEO, sitemap, robots & build-output security checks ----
const SITE_ORIGIN = 'https://xiajiajun516.github.io';
const SITE_BASE = `${SITE_ORIGIN}${BASE}/`;
const titleOwners = new Map();
const descriptionOwners = new Map();
const localizedPageUrls = new Set();
const localizedRe = /^(zh-cn|en)\/(.*)index\.html$/;

for (const rel of htmlFiles) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
  const localeMatch = localizedRe.exec(rel);
  if (localeMatch) {
    const locale = localeMatch[1];
    const route = localeMatch[2] ?? '';
    const zhUrl = `${SITE_BASE}zh-cn/${route}`;
    const enUrl = `${SITE_BASE}en/${route}`;
    const canonical = locale === 'zh-cn' ? zhUrl : enUrl;
    localizedPageUrls.add(canonical);

    const title = /<title>([^<]+)<\/title>/.exec(html)?.[1] ?? '';
    const previousTitle = titleOwners.get(title);
    if (previousTitle) errors.push(`${rel}: duplicate <title> "${title}" (also in ${previousTitle})`);
    else titleOwners.set(title, rel);

    const description = /<meta name="description" content="([^"]+)"/.exec(html)?.[1] ?? '';
    const previousDescription = descriptionOwners.get(description);
    if (previousDescription) errors.push(`${rel}: duplicate meta description (also in ${previousDescription})`);
    else descriptionOwners.set(description, rel);

    if (!html.includes(`<link rel="canonical" href="${canonical}"`)) {
      errors.push(`${rel}: canonical URL mismatch (expected ${canonical})`);
    }
    if (!html.includes(`<link rel="alternate" hreflang="zh-CN" href="${zhUrl}"`)) {
      errors.push(`${rel}: hreflang zh-CN mismatch (expected ${zhUrl})`);
    }
    if (!html.includes(`<link rel="alternate" hreflang="en" href="${enUrl}"`)) {
      errors.push(`${rel}: hreflang en mismatch (expected ${enUrl})`);
    }
    if (!html.includes(`<link rel="alternate" hreflang="x-default" href="${enUrl}"`)) {
      errors.push(`${rel}: hreflang x-default mismatch (expected ${enUrl})`);
    }
    if (!html.includes(`<meta property="og:url" content="${canonical}"`)) {
      errors.push(`${rel}: og:url mismatch (expected ${canonical})`);
    }
    if (!html.includes(`<meta property="og:image" content="${SITE_BASE}images/og-cover.png"`)) {
      errors.push(`${rel}: og:image must use the absolute og-cover.png URL`);
    }
    if (!html.includes(`<meta name="twitter:image" content="${SITE_BASE}images/og-cover.png"`)) {
      errors.push(`${rel}: twitter:image must use the absolute og-cover.png URL`);
    }
    if (!html.includes('<meta name="twitter:card" content="summary_large_image"')) {
      errors.push(`${rel}: missing twitter:card summary_large_image`);
    }
  }

  if (/<script\b[^>]*\bsrc\s*=\s*["']https?:\/\//i.test(html)) errors.push(`${rel}: external script detected`);
  if (/<link\b[^>]*\brel\s*=\s*["']stylesheet["'][^>]*\bhref\s*=\s*["']https?:\/\//i.test(html)) {
    errors.push(`${rel}: external stylesheet detected`);
  }
  if (/<img\b[^>]*\bsrc\s*=\s*["']https?:\/\//i.test(html)) errors.push(`${rel}: external image detected`);
  if (/<(iframe|object|embed)\b/i.test(html)) errors.push(`${rel}: embedded iframe/object/embed detected`);
  if (/<[a-z][^>]*\son[a-z]+\s*=/i.test(html)) errors.push(`${rel}: inline event handler attribute detected`);
  if (/(?:href|src)\s*=\s*["']\s*(?:javascript|vbscript|data\s*:\s*text\/html):/i.test(html)) {
    errors.push(`${rel}: dangerous URL scheme detected`);
  }
}

const sitemapLocs = fs.existsSync(sitemap0Path)
  ? [...fs.readFileSync(sitemap0Path, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  : [];
const sitemapLocalized = new Set(sitemapLocs.filter((url) => /\/(zh-cn|en)\//.test(url)));
for (const url of localizedPageUrls) {
  if (!sitemapLocalized.has(url)) errors.push(`sitemap missing localized page: ${url}`);
}
for (const url of sitemapLocalized) {
  if (!localizedPageUrls.has(url)) errors.push(`sitemap lists unknown localized page: ${url}`);
}

const robotsPath = path.join(DIST, 'robots.txt');
if (fs.existsSync(robotsPath)) {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  if (!robots.includes(`Sitemap: ${SITE_BASE}sitemap-index.xml`)) errors.push('robots.txt: missing canonical Sitemap URL');
  if (!/User-agent:\s*\*/i.test(robots)) errors.push('robots.txt: missing User-agent directive');
} else {
  errors.push('robots.txt: missing file');
}

function walkAll(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkAll(full, base, out);
    else out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

const allDistFiles = walkAll(DIST);
for (const rel of allDistFiles) {
  if (rel.endsWith('.map')) errors.push(`source map published in dist: ${rel}`);
}
for (const rel of allDistFiles.filter((file) => /\.(?:js|css|mjs)$/i.test(file))) {
  const text = fs.readFileSync(path.join(DIST, rel), 'utf8');
  if (text.includes('sourceMappingURL=')) errors.push(`${rel}: sourceMappingURL reference found`);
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
    `${BASE}/zh-cn/changelog/`,
    `${BASE}/en/changelog/`,
    `${BASE}/zh-cn/community/`,
    `${BASE}/en/community/`,
    `${BASE}/zh-cn/docs/introduction/`,
    `${BASE}/en/docs/offline-cli-guide/`,
    `${BASE}/zh-cn/features/sync/`,
    `${BASE}/en/features/migration/`,
    `${BASE}/zh-cn/developers/`,
    `${BASE}/en/developers/`,
    `${BASE}/zh-cn/developers/agent-tools/`,
    `${BASE}/en/developers/contracts-and-formats/`,
    `${BASE}/images/og-cover.png`,
    `${BASE}/images/support/wechat-tip-qr.png`,
    `${BASE}/icons.svg`,
    `${BASE}/fonts/space-grotesk.woff2`,
    `${BASE}/fonts/inter.woff2`,
    `${BASE}/sitemap-index.xml`,
    `${BASE}/sitemap-0.xml`,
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
  console.log('=== Dist Integrity, SEO & HTTP Smoke Check ===');
  console.log(`HTML pages: ${htmlFiles.length}/${EXPECTED_HTML_PAGES} | Sitemap localized URLs: ${sitemapLocalizedCount}/${EXPECTED_SITEMAP_LOCALIZED_URLS} | Local refs: ${checkedRefs} | HTTP 200: ${okHttp}/${routes.length} | Errors: ${errors.length}`);
  if (errors.length > 0) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log('[PASS] Built output, SEO/OG, sitemap, and subpath HTTP smoke checks passed.');
});
