#!/usr/bin/env node
/**
 * Generate static 1200x630 Open Graph cover image (public/images/og-cover.png).
 * Uses locked brand colors and official brand-icon.svg geometry with ZERO hardcoded stats/versions.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const sharp = require('sharp');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="630" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0B1120"/>
      <stop offset="65%" stop-color="#0F172A"/>
      <stop offset="100%" stop-color="#111C35"/>
    </linearGradient>
    <radialGradient id="glowA" cx="88%" cy="18%" r="45%">
      <stop offset="0%" stop-color="#1D4ED8" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#0B1120" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowB" cx="15%" cy="85%" r="42%">
      <stop offset="0%" stop-color="#10B981" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#0B1120" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="cm-snapshot-back" x1="4" y1="4" x2="26.1" y2="26.1" gradientUnits="userSpaceOnUse">
      <stop stop-color="#45E7A4"/>
      <stop offset="1" stop-color="#145AF3"/>
    </linearGradient>
    <linearGradient id="cm-snapshot-front" x1="9.9" y1="9.9" x2="32" y2="32" gradientUnits="userSpaceOnUse">
      <stop stop-color="#67C7FE"/>
      <stop offset="1" stop-color="#324DE2"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glowA)"/>
  <rect width="1200" height="630" fill="url(#glowB)"/>

  <!-- Subtle architectural border frame -->
  <rect x="44" y="44" width="1112" height="542" rx="28" fill="none" stroke="#1E293B" stroke-width="2"/>

  <!-- Official brand icon scaled cleanly -->
  <g transform="translate(104, 134) scale(2.85)">
    <rect x="4" y="4" width="22.1" height="22.1" rx="5.2" fill="url(#cm-snapshot-back)" fill-opacity="0.92"/>
    <rect x="9.9" y="9.9" width="22.1" height="22.1" rx="5.2" fill="url(#cm-snapshot-front)"/>
    <path d="M20.95 15.8V26.1" stroke="#FFFFFF" stroke-width="2.9" stroke-linecap="round"/>
    <path d="M17.27 22.4L20.95 26.1L24.63 22.4" stroke="#FFFFFF" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/>
  </g>

  <!-- Eyebrow pill -->
  <rect x="104" y="276" width="336" height="40" rx="20" fill="#1E293B" stroke="#334155" stroke-width="1.5"/>
  <text x="128" y="302" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" fill="#7DD3FC" letter-spacing="0.4">DeepSeek Harness Plugin &amp; CLI</text>

  <!-- Main Title -->
  <text x="104" y="396" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="700" fill="#F8FAFC" letter-spacing="-1.5">DSH Config Manager</text>

  <!-- Subtitle (zero hardcoded stats or version numbers) -->
  <text x="104" y="454" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="400" fill="#CBD5E1">Backup  ·  Migration  ·  Remote Sync  ·  Offline Rescue CLI</text>

  <!-- Footer identifier -->
  <line x1="104" y1="504" x2="1096" y2="504" stroke="#1E293B" stroke-width="1.5"/>
  <text x="104" y="544" font-family="Consolas, Courier New, monospace" font-size="20" fill="#94A3B8">github.com/xiajiajun516/dsh-config-manager</text>
  <text x="1096" y="544" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="600" fill="#34D399">MIT Open Source</text>
</svg>
`;

const outPath = path.join(ROOT, 'public', 'images', 'og-cover.png');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
await sharp(Buffer.from(svg), { density: 144 })
  .resize(1200, 630)
  .png({ compressionLevel: 9 })
  .toFile(outPath);

const meta = await sharp(outPath).metadata();
console.log(`Generated ${path.relative(ROOT, outPath)}: ${meta.width}x${meta.height} (${fs.statSync(outPath).size} bytes)`);
