#!/usr/bin/env node
/**
 * Phase 3 Adversarial Governance Stress Test Suite
 * Executes isolated positive & negative fixtures across all 8 governance guard scripts
 * plus live checks against the actual website repo and read-only main repo.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GUARDS = path.join(ROOT, 'scripts', 'guards');
const MAIN_REPO = path.resolve(ROOT, '..', 'dsh-config-manager');

const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dcm-stress-'));
const results = [];

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
}

function runGuard(id, domain, scenario, script, args, expectPass, expectSubstring = '') {
  const proc = spawnSync(process.execPath, [path.join(GUARDS, script), ...args], {
    encoding: 'utf8',
    cwd: ROOT,
  });
  const combined = `${proc.stdout || ''}${proc.stderr || ''}`.trim().replace(/\r?\n/g, ' | ');
  const gotPass = proc.status === 0;
  const subOk = !expectSubstring || combined.toLowerCase().includes(expectSubstring.toLowerCase());
  const ok = gotPass === expectPass && subOk;
  results.push({ id, domain, scenario, expectPass, status: proc.status, ok, output: combined.slice(0, 180) });
}

const VALID_FM = (lang, hash = 'v0.20.0', extra = {}) => `---
title: "${extra.title || 'Quick Start'}"
description: "Verified quick start guide for DSH Config Manager."
lang: "${lang}"
section: "docs"
order: 10
status: "${extra.status || 'implemented'}"
lastVerified: "2026-12-29"
${extra.omitSourceRef ? '' : 'sourceRef: "README.md, src/cli/help.ts"'}
sourceHash: "${hash}"
---
`;

try {
  // ---- Domain 1: Design Tokens ----
  const d1Hex = path.join(tmpBase, 'd1-hex');
  write(path.join(d1Hex, 'styles', 'button.css'), '.btn { color: #145AF3; }\n');
  runGuard('ST-01', 'Design Tokens', 'Raw #hex color inside component CSS', 'check-design-tokens.mjs', ['--target', d1Hex], false, 'forbidden raw color');

  const d1Rgba = path.join(tmpBase, 'd1-rgba');
  write(path.join(d1Rgba, 'components', 'Card.astro'), '<div class="c"></div><style>.c { background: rgba(15, 23, 42, 0.5); }</style>');
  runGuard('ST-02', 'Design Tokens', 'Raw rgba() color inside .astro <style>', 'check-design-tokens.mjs', ['--target', d1Rgba], false, 'forbidden raw color');

  const d1Clean = path.join(tmpBase, 'd1-clean');
  write(path.join(d1Clean, 'styles', 'tokens.css'), ':root { --dcm-accent: #1D4ED8; }');
  write(path.join(d1Clean, 'styles', 'button.css'), '.btn { color: var(--dcm-accent); background: var(--dcm-bg); }');
  runGuard('ST-03', 'Design Tokens', 'Compliant tokens.css + var(--dcm-*) usage', 'check-design-tokens.mjs', ['--target', d1Clean], true);

  // ---- Domain 2: Bilingual Completeness ----
  const d2Miss = path.join(tmpBase, 'd2-miss');
  write(path.join(d2Miss, 'docs', 'zh-cn', 'sync-guide.md'), `${VALID_FM('zh-cn')}\n## 简介\n`);
  runGuard('ST-04', 'Bilingual Parity', 'Chinese page missing English counterpart', 'check-bilingual-parity.mjs', ['--content', d2Miss], false, 'missing English translation');

  const d2Hash = path.join(tmpBase, 'd2-hash');
  write(path.join(d2Hash, 'docs', 'zh-cn', 'sync-guide.md'), `${VALID_FM('zh-cn', 'v0.20.0')}\n## 简介\n`);
  write(path.join(d2Hash, 'docs', 'en', 'sync-guide.md'), `${VALID_FM('en', 'v0.19.0')}\n## Overview\n`);
  runGuard('ST-05', 'Bilingual Parity', 'Mismatched sourceHash between zh-cn and en', 'check-bilingual-parity.mjs', ['--content', d2Hash], false, 'sourceHash mismatch');

  const d2Ui = path.join(tmpBase, 'd2-ui');
  write(path.join(d2Ui, 'docs', 'zh-cn', 'intro.md'), `${VALID_FM('zh-cn')}\n## 简介\n`);
  write(path.join(d2Ui, 'docs', 'en', 'intro.md'), `${VALID_FM('en')}\n## Intro\n`);
  const uiMiss = path.join(d2Ui, 'ui.ts');
  write(uiMiss, `export const ui = { 'zh-cn': { 'nav.home': '首页', 'nav.docs': '文档' }, 'en': { 'nav.home': 'Home' } };`);
  runGuard('ST-06', 'Bilingual Parity', 'Missing English key in UI dictionary', 'check-bilingual-parity.mjs', ['--content', path.join(d2Ui, 'docs'), '--i18n', uiMiss], false, "missing 'en' UI key");

  const d2Clean = path.join(tmpBase, 'd2-clean');
  write(path.join(d2Clean, 'docs', 'zh-cn', 'intro.md'), `${VALID_FM('zh-cn')}\n## 简介\n`);
  write(path.join(d2Clean, 'docs', 'en', 'intro.md'), `${VALID_FM('en')}\n## Intro\n`);
  const uiOk = path.join(d2Clean, 'ui.ts');
  write(uiOk, `export const ui = { 'zh-cn': { 'nav.home': '首页', 'nav.docs': '文档' }, 'en': { 'nav.home': 'Home', 'nav.docs': 'Docs' } };`);
  runGuard('ST-07', 'Bilingual Parity', 'Compliant paired content + UI keys', 'check-bilingual-parity.mjs', ['--content', path.join(d2Clean, 'docs'), '--i18n', uiOk], true);

  // ---- Domain 3: Content Structure & Metadata ----
  const d3Fm = path.join(tmpBase, 'd3-fm');
  write(path.join(d3Fm, 'docs', 'en', 'guide.md'), `${VALID_FM('en', 'v0.20.0', { omitSourceRef: true })}\n## Overview\n`);
  runGuard('ST-08', 'Content Standards', 'Missing required sourceRef frontmatter', 'check-content-standards.mjs', ['--content', d3Fm], false, 'sourceRef');

  const d3Skip = path.join(tmpBase, 'd3-skip');
  write(path.join(d3Skip, 'docs', 'en', 'guide.md'), `${VALID_FM('en')}\n## Overview\n\n#### Skipped H3\n`);
  runGuard('ST-09', 'Content Standards', 'Skipped heading level (H2 -> H4)', 'check-content-standards.mjs', ['--content', d3Skip], false, 'skipped heading level');

  const d3H1 = path.join(tmpBase, 'd3-h1');
  write(path.join(d3H1, 'docs', 'en', 'guide.md'), `${VALID_FM('en')}\n# Duplicate H1\n`);
  runGuard('ST-10', 'Content Standards', 'Inline H1 heading inside markdown body', 'check-content-standards.mjs', ['--content', d3H1], false, 'must not contain H1');

  const d3Fence = path.join(tmpBase, 'd3-fence');
  write(path.join(d3Fence, 'docs', 'en', 'guide.md'), `${VALID_FM('en')}\n## CLI\n\n\`\`\`\ndcm help\n\`\`\`\n`);
  runGuard('ST-11', 'Content Standards', 'Unlabeled fenced code block', 'check-content-standards.mjs', ['--content', d3Fence], false, 'unlabeled code fence');

  const d3Name = path.join(tmpBase, 'd3-name');
  write(path.join(d3Name, 'docs', 'en', 'Bad_Name.md'), `${VALID_FM('en')}\n## Overview\n`);
  runGuard('ST-12', 'Content Standards', 'Non-kebab-case filename (Bad_Name.md)', 'check-content-standards.mjs', ['--content', d3Name], false, 'kebab-case');

  const d3Clean = path.join(tmpBase, 'd3-clean');
  write(path.join(d3Clean, 'docs', 'en', 'quick-start.md'), `${VALID_FM('en')}\n## Overview\n\n### Install\n\n\`\`\`bash\ndsh plugin --profile web add dsh-config-manager@latest\n\`\`\`\n`);
  runGuard('ST-13', 'Content Standards', 'Compliant filename, frontmatter, H2->H3 & labeled fence', 'check-content-standards.mjs', ['--content', d3Clean], true);

  // ---- Domain 4: Component Reuse ----
  const d4Rogue = path.join(tmpBase, 'd4-rogue');
  write(path.join(d4Rogue, 'components', 'ui', 'FancyButton.astro'), '<button><slot /></button>');
  runGuard('ST-14', 'Component Reuse', 'Unregistered FancyButton.astro in components/ui/', 'check-component-reuse.mjs', ['--target', d4Rogue], false, 'unregistered UI component');

  const d4Inline = path.join(tmpBase, 'd4-inline');
  write(path.join(d4Inline, 'pages', 'en', 'index.astro'), '<div style="color: red; padding: 12px">Hack</div>');
  runGuard('ST-15', 'Component Reuse', 'Inline visual style hack inside page', 'check-component-reuse.mjs', ['--target', d4Inline], false, 'inline style bypasses');

  const d4Clean = path.join(tmpBase, 'd4-clean');
  write(path.join(d4Clean, 'components', 'ui', 'Icon.astro'), '<svg class="icon"><use href="#x"></use></svg>');
  write(path.join(d4Clean, 'pages', 'en', 'index.astro'), '<Icon name="check" />');
  runGuard('ST-16', 'Component Reuse', 'Registered Icon.astro + clean page usage', 'check-component-reuse.mjs', ['--target', d4Clean], true);

  // ---- Domain 5: ADR Constraints ----
  const d5Gap = path.join(tmpBase, 'd5-gap.md');
  const mkAdr = (num, status = 'Accepted') => `## ADR-${num}: Title ${num}\n- **Decision ID**: \`ADR-${num}\`\n- **Title**: T\n- **Date**: 2026-12-29\n- **Status**: \`${status}\`\n- **Context**: C\n- **Alternatives Considered**: A\n- **Final Decision**: D\n- **Rationale**: R\n- **Impact Scope**: I\n- **Conditions for Re-evaluation**: E\n`;
  write(d5Gap, `${mkAdr('001')}\n${mkAdr('003')}`);
  runGuard('ST-17', 'ADR Constraints', 'Deleted historical ADR-002 gap detected', 'check-adr-constraints.mjs', ['--decisions', d5Gap], false, 'missing ADR-002');

  const d5BadStatus = path.join(tmpBase, 'd5-status.md');
  write(d5BadStatus, mkAdr('001', 'Draft'));
  runGuard('ST-18', 'ADR Constraints', 'Invalid ADR status ("Draft")', 'check-adr-constraints.mjs', ['--decisions', d5BadStatus], false, 'invalid or missing status');

  const d5Stack = path.join(tmpBase, 'd5-pkg.json');
  write(d5Stack, JSON.stringify({ dependencies: { astro: '^5.0.0', tailwindcss: '^4.0.0' } }));
  runGuard('ST-19', 'ADR Constraints', 'Unapproved core dependency (tailwindcss) in package.json', 'check-adr-constraints.mjs', ['--decisions', path.join(ROOT, '.governance', 'DECISIONS.md'), '--pkg', d5Stack], false, 'unapproved core dependency');

  const d5OkPkg = path.join(tmpBase, 'd5-ok-pkg.json');
  write(d5OkPkg, JSON.stringify({ dependencies: { astro: '^5.0.0', '@astrojs/sitemap': '^3.0.0' }, devDependencies: { typescript: '^5.8.0', pagefind: '^1.0.0' } }));
  runGuard('ST-20', 'ADR Constraints', 'Live repo DECISIONS.md + approved Astro stack', 'check-adr-constraints.mjs', ['--decisions', path.join(ROOT, '.governance', 'DECISIONS.md'), '--pkg', d5OkPkg], true);

  // ---- Domain 6: Main Repo Read-Only Boundary ----
  const d6Dirty = path.join(tmpBase, 'd6-dirty-main');
  fs.mkdirSync(d6Dirty, { recursive: true });
  execFileSync('git', ['-C', d6Dirty, 'init', '-b', 'main'], { stdio: 'ignore' });
  write(path.join(d6Dirty, 'README.md'), 'unauthorized change');
  runGuard('ST-21', 'Main Repo Boundary', 'Dirty temp main repo detected', 'check-main-repo-boundary.mjs', ['--main-repo', d6Dirty, '--target', path.join(tmpBase, 'd6-empty')], false, 'dirty');

  const d6Cmd = path.join(tmpBase, 'd6-bad-wf');
  const badEditCmd = ['gh', 'repo', 'edit', 'xiajiajun516/' + 'dsh-config-manager', '--home' + 'page', 'https://example.com'].join(' ');
  write(path.join(d6Cmd, '.github', 'workflows', 'bad.yml'), `run: ${badEditCmd}`);
  runGuard('ST-22', 'Main Repo Boundary', 'Forbidden gh repo edit on main repo in workflow', 'check-main-repo-boundary.mjs', ['--main-repo', path.join(tmpBase, 'nonexistent'), '--target', d6Cmd], false, 'forbidden gh repo edit');

  runGuard('ST-23', 'Main Repo Boundary', 'Live main repo matches external baseline + website scripts clean', 'check-main-repo-boundary.mjs', ['--main-repo', MAIN_REPO, '--target', ROOT, '--baseline', path.join(ROOT, '.governance', 'external-main-repo-baseline.json')], true);

  const d6Base = path.join(tmpBase, 'd6-baseline');
  fs.mkdirSync(d6Base, { recursive: true });
  execFileSync('git', ['-C', d6Base, 'init', '-b', 'main'], { stdio: 'ignore' });
  execFileSync('git', ['-C', d6Base, 'config', 'user.email', 'test@example.com'], { stdio: 'ignore' });
  execFileSync('git', ['-C', d6Base, 'config', 'user.name', 'Test'], { stdio: 'ignore' });
  write(path.join(d6Base, 'tracked.txt'), 'line 1\n');
  execFileSync('git', ['-C', d6Base, 'add', '.'], { stdio: 'ignore' });
  execFileSync('git', ['-C', d6Base, 'commit', '-m', 'init'], { stdio: 'ignore' });
  write(path.join(d6Base, 'tracked.txt'), 'line 1\nexternal edit\n');
  const diffBuf = execFileSync('git', ['-C', d6Base, 'diff', 'HEAD', '--', 'tracked.txt']);
  const diffHash = crypto.createHash('sha256').update(diffBuf).digest('hex');
  const baselineFile = path.join(tmpBase, 'd6-baseline.json');
  write(baselineFile, JSON.stringify({ entries: [{ path: 'tracked.txt', status: ' M', diffSha256: diffHash }] }));
  runGuard('ST-35', 'Main Repo Boundary', 'Temp dirty repo matching recorded external baseline passes', 'check-main-repo-boundary.mjs', ['--main-repo', d6Base, '--target', path.join(tmpBase, 'd6-empty'), '--baseline', baselineFile], true);

  write(path.join(d6Base, 'tracked.txt'), 'line 1\nexternal edit\nNEW UNAUTHORIZED LINE\n');
  runGuard('ST-36', 'Main Repo Boundary', 'Temp dirty repo diverging from external baseline fails', 'check-main-repo-boundary.mjs', ['--main-repo', d6Base, '--target', path.join(tmpBase, 'd6-empty'), '--baseline', baselineFile], false, 'external baseline file changed');

  // ---- Domain 7: Feature Truthfulness ----
  const d7Disc = path.join(tmpBase, 'd7-discord');
  write(path.join(d7Disc, 'community.md'), 'Join us: https://discord.gg/fakeinvite');
  runGuard('ST-24', 'Feature Truthfulness', 'Unverified Discord link rejected', 'check-feature-truthfulness.mjs', ['--target', d7Disc], false, 'Discord link');

  const d7Npm = path.join(tmpBase, 'd7-npm');
  write(path.join(d7Npm, 'home.astro'), '<img src="https://img.shields.io/npm/dm/dsh-config-manager" />');
  runGuard('ST-25', 'Feature Truthfulness', 'Disabled npm download badge rejected', 'check-feature-truthfulness.mjs', ['--target', d7Npm], false, 'npm download stats');

  const d7Drift = path.join(tmpBase, 'd7-drift');
  write(path.join(d7Drift, 'tools.md'), 'Registers 5 model tools in DSH sessions.');
  runGuard('ST-26', 'Feature Truthfulness', 'Stale README drift ("5 model tools") rejected', 'check-feature-truthfulness.mjs', ['--target', d7Drift], false, '9 model tools');

  const d7Todo = path.join(tmpBase, 'd7-todo');
  write(path.join(d7Todo, 'draft.md'), 'Details TODO later.');
  runGuard('ST-27', 'Feature Truthfulness', 'Unresolved TODO placeholder rejected', 'check-feature-truthfulness.mjs', ['--target', d7Todo], false, 'placeholder');

  const d7Plan = path.join(tmpBase, 'd7-planned');
  write(path.join(d7Plan, 'sync.md'), 'Streaming sync for >64 MiB objects is implemented and shipped.');
  runGuard('ST-28', 'Feature Truthfulness', 'Planned feature claimed as Implemented rejected', 'check-feature-truthfulness.mjs', ['--target', d7Plan], false, 'Planned feature');

  const d7Clean = path.join(tmpBase, 'd7-clean');
  write(path.join(d7Clean, 'tools.md'), 'Registers 9 model tools verified in src/core/model-tools.ts. GitHub Stars: 469, Forks: 31.');
  runGuard('ST-29', 'Feature Truthfulness', 'Compliant verified feature copy', 'check-feature-truthfulness.mjs', ['--target', d7Clean], true);

  const d7DiscOk = path.join(tmpBase, 'd7-discord-ok');
  write(path.join(d7DiscOk, 'community.md'), 'Join us: https://discord.gg/bQRM3YVTKw');
  runGuard('ST-43', 'Feature Truthfulness', 'Allowlisted official Discord invite passes (ADR-016)', 'check-feature-truthfulness.mjs', ['--target', d7DiscOk], true);

  const d7DiscTampered = path.join(tmpBase, 'd7-discord-tampered');
  write(path.join(d7DiscTampered, 'community.md'), 'Join us: https://discord.gg/bQRM3YVTKwFake');
  runGuard('ST-44', 'Feature Truthfulness', 'Tampered suffix on Discord invite rejected (ADR-016)', 'check-feature-truthfulness.mjs', ['--target', d7DiscTampered], false, 'Discord link');

  // ---- Domain 8: CI Quality Gates ----
  const d8Bypass = path.join(tmpBase, 'd8-bypass');
  write(path.join(d8Bypass, 'ci.yml'), 'jobs:\n  verify:\n    continue-on-error: true\n');
  runGuard('ST-30', 'CI Gates', 'continue-on-error: true bypass rejected', 'check-ci-gates.mjs', ['--workflows', d8Bypass], false, 'continue-on-error');

  const d8Perm = path.join(tmpBase, 'd8-perm');
  write(path.join(d8Perm, 'sync.yml'), 'permissions: write-all\njobs: {}\n');
  runGuard('ST-31', 'CI Gates', 'permissions: write-all rejected', 'check-ci-gates.mjs', ['--workflows', d8Perm], false, 'write-all');

  const d8Ungated = path.join(tmpBase, 'd8-ungated');
  write(path.join(d8Ungated, 'deploy.yml'), 'jobs:\n  deploy:\n    steps:\n      - uses: actions/deploy-pages@d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e\n');
  runGuard('ST-32', 'CI Gates', 'Ungated GitHub Pages deploy without needs: rejected', 'check-ci-gates.mjs', ['--workflows', d8Ungated], false, 'needs:');

  const d8MissGate = path.join(tmpBase, 'd8-miss-gate');
  write(path.join(d8MissGate, 'ci.yml'), 'permissions:\n  contents: read\njobs:\n  verify:\n    steps:\n      - run: npm run build\n');
  runGuard('ST-33', 'CI Gates', 'CI workflow missing mandatory gates rejected', 'check-ci-gates.mjs', ['--workflows', d8MissGate], false, 'missing mandatory gate');

  const d8Clean = path.join(tmpBase, 'd8-clean');
  write(path.join(d8Clean, 'ci.yml'), 'permissions:\n  contents: read\njobs:\n  verify:\n    steps:\n      - run: node scripts/check-governance.mjs\n      - run: node scripts/guards/check-design-tokens.mjs\n      - run: node scripts/guards/check-bilingual-parity.mjs\n      - run: npm run lint\n      - run: npm run typecheck\n      - run: npm run build\n      - run: npm test\n');
  write(path.join(d8Clean, 'deploy.yml'), 'jobs:\n  deploy:\n    needs: verify\n    steps:\n      - uses: actions/deploy-pages@d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e\n');
  runGuard('ST-34', 'CI Gates', 'Compliant least-privilege CI + gated deploy workflow', 'check-ci-gates.mjs', ['--workflows', d8Clean], true);

  const d8Unpinned = path.join(tmpBase, 'd8-unpinned');
  write(path.join(d8Unpinned, 'ci.yml'), 'permissions:\n  contents: read\njobs:\n  verify:\n    steps:\n      - uses: actions/checkout@v4\n');
  runGuard('ST-37', 'CI Gates', 'Unpinned action tag rejected (must use full commit SHA)', 'check-ci-gates.mjs', ['--workflows', d8Unpinned], false, 'commit SHA');

  const d8TopPerm = path.join(tmpBase, 'd8-top-perm');
  write(
    path.join(d8TopPerm, 'deploy.yml'),
    'permissions:\n  contents: read\n  pages: write\n  id-token: write\njobs:\n  deploy:\n    needs: verify\n    steps:\n      - uses: actions/deploy-pages@d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e\n'
  );
  runGuard('ST-38', 'CI Gates', 'Workflow-level pages/id-token write rejected (must be job-scoped)', 'check-ci-gates.mjs', ['--workflows', d8TopPerm], false, 'least privilege');

  const d8NoLint = path.join(tmpBase, 'd8-no-lint');
  write(
    path.join(d8NoLint, 'ci.yml'),
    'permissions:\n  contents: read\njobs:\n  verify:\n    steps:\n      - run: node scripts/check-governance.mjs\n      - run: node scripts/guards/check-design-tokens.mjs\n      - run: node scripts/guards/check-bilingual-parity.mjs\n      - run: npm run typecheck\n      - run: npm run build\n      - run: npm test\n'
  );
  runGuard('ST-39', 'CI Gates', 'CI workflow missing mandatory lint (G3) gate rejected', 'check-ci-gates.mjs', ['--workflows', d8NoLint], false, 'lint');

  const d8NoDispatch = path.join(tmpBase, 'd8-no-dispatch');
  write(path.join(d8NoDispatch, 'sync.yml'), 'permissions:\n  contents: write\njobs:\n  sync:\n    steps:\n      - run: git push\n');
  runGuard('ST-40', 'CI Gates', 'Automated git push without a deploy dispatch rejected', 'check-ci-gates.mjs', ['--workflows', d8NoDispatch], false, 'deploy-pages');

  const d8NoDispatchPerm = path.join(tmpBase, 'd8-no-dispatch-perm');
  write(
    path.join(d8NoDispatchPerm, 'sync.yml'),
    'permissions:\n  contents: write\njobs:\n  sync:\n    steps:\n      - run: git push\n      - run: gh workflow run deploy-pages.yml --ref main\n'
  );
  runGuard('ST-41', 'CI Gates', 'Deploy dispatch without actions: write rejected', 'check-ci-gates.mjs', ['--workflows', d8NoDispatchPerm], false, 'actions: write');

  const d8DispatchOk = path.join(tmpBase, 'd8-dispatch-ok');
  write(
    path.join(d8DispatchOk, 'verify.yml'),
    'permissions:\n  contents: read\njobs:\n  verify:\n    steps:\n      - uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262\n        with:\n          persist-credentials: false\n'
  );
  write(
    path.join(d8DispatchOk, 'sync.yml'),
    'permissions:\n  contents: write\n  actions: write\njobs:\n  sync:\n    steps:\n      - run: git push\n      - run: gh workflow run deploy-pages.yml --ref main\n'
  );
  runGuard('ST-42', 'CI Gates', 'Compliant sync dispatch + hardened checkout passes', 'check-ci-gates.mjs', ['--workflows', d8DispatchOk], true);
} finally {
  fs.rmSync(tmpBase, { recursive: true, force: true });
}

console.log(`=== Governance Stress Test Report (8 Domains, ${results.length} Cases) ===`);
let passed = 0;
let failed = 0;
for (const r of results) {
  if (r.ok) passed++;
  else failed++;
  const expectLabel = r.expectPass ? 'EXPECT PASS' : 'EXPECT FAIL';
  console.log(`${r.ok ? '[PASS]' : '[FAIL]'} ${r.id} [${r.domain}] (${expectLabel}, exit=${r.status}) ${r.scenario}`);
  if (!r.ok) console.log(`       Detail: ${r.output}`);
}
console.log('---');
console.log(`Total cases: ${results.length} | Passed: ${passed} | Failed: ${failed}`);
if (failed > 0) process.exit(1);
