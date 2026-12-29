#!/usr/bin/env node
/**
 * Guard 4: Component Reuse & Registry Enforcement
 * Ensures src/components/ui/ contains only components registered in design/COMPONENT-CONTRACTS.md
 * and forbids inline visual style hacks inside pages/ and components/sections/.
 * Usage: node scripts/guards/check-component-reuse.mjs [--target <srcDir>]
 */
import fs from 'node:fs';
import path from 'node:path';

function arg(flag, fallback) {
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const target = path.resolve(arg('--target', 'src'));
const ALLOWED_UI_COMPONENTS = new Set([
  'Button.astro', 'Breadcrumbs.astro', 'Card.astro', 'Dialog.astro', 'Tabs.astro',
  'Dropdown.astro', 'SearchModal.astro', 'CodeBlock.astro', 'Alert.astro', 'Table.astro',
  'Badge.astro', 'Kbd.astro', 'ThemeToggle.astro', 'LocaleSwitcher.astro',
  'AssetPicture.astro', 'StatsBar.astro', 'ReleaseCard.astro',
]);

const violations = [];

const uiDir = path.join(target, 'components', 'ui');
if (fs.existsSync(uiDir)) {
  for (const entry of fs.readdirSync(uiDir, { withFileTypes: true })) {
    if (!entry.isFile() || !/\.(astro|tsx|jsx)$/i.test(entry.name)) continue;
    if (!ALLOWED_UI_COMPONENTS.has(entry.name)) {
      violations.push(`unregistered UI component: components/ui/${entry.name} (register in design/COMPONENT-CONTRACTS.md first)`);
    }
  }
}

const INLINE_HACK_RE = /style\s*=\s*["'][^"']*\b(?:color|background(?:-color)?|font-size|font-family|margin|padding|border-radius)\s*:/i;

function scanPages(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) scanPages(full);
    else if (/\.(astro|tsx|jsx)$/i.test(e.name)) {
      const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (INLINE_HACK_RE.test(line)) {
          violations.push(`${path.relative(target, full)}:${idx + 1}: inline style bypasses components/tokens`);
        }
      });
    }
  }
}

scanPages(path.join(target, 'pages'));
scanPages(path.join(target, 'components', 'sections'));

if (violations.length > 0) {
  console.error(`[FAIL] check-component-reuse: ${violations.length} violation(s) found`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}
console.log('[PASS] check-component-reuse: all UI components registered and pages free of inline style hacks');
