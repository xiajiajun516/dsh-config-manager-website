#!/usr/bin/env node
/**
 * Minimal static server that reproduces GitHub Pages hosting semantics for the
 * built site under the real base path `/dsh-config-manager-website/`.
 * Used by Playwright's webServer (no runtime dependency on `astro preview`).
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIST = path.join(ROOT, 'dist');
const BASE = '/dsh-config-manager-website';
const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 4321);

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('[e2e-server] dist/index.html not found. Run "npm run build" before starting the server.');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_filter': 'application/octet-stream',
  '.pf_meta': 'application/octet-stream',
};

function contentType(file) {
  return MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream';
}

function sendNotFound(res) {
  const notFound = path.join(DIST, '404.html');
  if (fs.existsSync(notFound)) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(fs.readFileSync(notFound));
    return;
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`).pathname);
  } catch {
    sendNotFound(res);
    return;
  }

  if (pathname === BASE) {
    res.writeHead(301, { Location: `${BASE}/` });
    res.end();
    return;
  }
  if (!pathname.startsWith(`${BASE}/`)) {
    sendNotFound(res);
    return;
  }

  const rel = pathname.slice(BASE.length + 1);
  const distRoot = path.resolve(DIST);
  const target = path.resolve(distRoot, rel);
  if (target !== distRoot && !target.startsWith(distRoot + path.sep)) {
    sendNotFound(res);
    return;
  }

  let file = target;
  if (rel === '' || rel.endsWith('/')) file = path.join(target, 'index.html');
  if (!fs.existsSync(file)) {
    sendNotFound(res);
    return;
  }

  const stat = fs.statSync(file);
  if (stat.isDirectory()) {
    res.writeHead(301, { Location: pathname.endsWith('/') ? pathname : `${pathname}/` });
    res.end();
    return;
  }

  res.writeHead(200, {
    'Content-Type': contentType(file),
    'Content-Length': stat.size,
    'Cache-Control': 'no-store',
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(file).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`[e2e-server] serving dist at http://${HOST}:${PORT}${BASE}/`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
