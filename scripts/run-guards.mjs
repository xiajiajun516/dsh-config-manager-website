#!/usr/bin/env node
/**
 * Cross-platform runner for all 8 governance guard scripts against the real repository.
 */
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GUARDS = path.join(ROOT, 'scripts', 'guards');

const RUNS = [
  ['check-design-tokens.mjs', ['--target', 'src']],
  ['check-bilingual-parity.mjs', ['--content', 'src/content', '--i18n', 'src/i18n/ui.ts']],
  ['check-content-standards.mjs', ['--content', 'src/content']],
  ['check-component-reuse.mjs', ['--target', 'src']],
  ['check-adr-constraints.mjs', ['--decisions', '.governance/DECISIONS.md', '--pkg', 'package.json']],
  ['check-main-repo-boundary.mjs', ['--main-repo', '../dsh-config-manager', '--target', '.', '--baseline', '.governance/external-main-repo-baseline.json']],
  ['check-feature-truthfulness.mjs', ['--target', 'src']],
  ['check-ci-gates.mjs', ['--workflows', '.github/workflows']],
];

let failures = 0;
for (const [script, args] of RUNS) {
  const res = spawnSync(process.execPath, [path.join(GUARDS, script), ...args], {
    cwd: ROOT,
    stdio: 'inherit',
  });
  if (res.status !== 0) failures++;
}

if (failures > 0) {
  console.error(`\n[FAIL] run-guards: ${failures} guard(s) failed.`);
  process.exit(1);
}
console.log(`\n[PASS] run-guards: all ${RUNS.length} governance guards passed.`);
