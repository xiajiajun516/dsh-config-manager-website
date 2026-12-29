import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createSearchController,
  filterHitsByLocale,
  splitHighlightSegments,
  type SearchHit,
} from '../../src/lib/search-controller.ts';

describe('search controller behavior', () => {
  it('filters hits strictly by active locale URL segment', () => {
    const mixed: SearchHit[] = [
      { url: '/dsh-config-manager-website/zh-cn/docs/quick-start/', title: '快速上手', excerpt: '' },
      { url: '/dsh-config-manager-website/en/docs/quick-start/', title: 'Quick Start', excerpt: '' },
    ];
    assert.deepEqual(filterHitsByLocale(mixed, 'zh-cn').map((h) => h.title), ['快速上手']);
    assert.deepEqual(filterHitsByLocale(mixed, 'en').map((h) => h.title), ['Quick Start']);
  });

  it('splits highlight segments safely for English, CJK, and XSS-like strings', () => {
    const en = splitHighlightSegments('Quick Start guide for backup', 'quick backup');
    assert.deepEqual(en, [
      { text: 'Quick', match: true },
      { text: ' Start guide for ', match: false },
      { text: 'backup', match: true },
    ]);

    const zh = splitHighlightSegments('安全备份与跨机迁移', '备份');
    assert.deepEqual(zh, [
      { text: '安全', match: false },
      { text: '备份', match: true },
      { text: '与跨机迁移', match: false },
    ]);

    const xss = splitHighlightSegments('<script>alert(1)</script>', '<script>');
    assert.equal(xss[0]?.match, true);
    assert.equal(xss[0]?.text, '<script>');
  });

  it('transitions idle -> loading -> ready and wraps ArrowUp/ArrowDown selection for Enter', async () => {
    const states: string[] = [];
    const ctrl = createSearchController(
      {
        async search() {
          return [
            { url: '/dsh-config-manager-website/en/docs/quick-start/', title: 'Quick Start', excerpt: 'first' },
            { url: '/dsh-config-manager-website/en/features/backup-restore/', title: 'Backup', excerpt: 'second' },
            { url: '/dsh-config-manager-website/en/developers/architecture-overview/', title: 'Arch', excerpt: 'third' },
          ];
        },
      },
      (snap) => states.push(snap.state)
    );

    assert.equal(ctrl.getSnapshot().state, 'idle');
    await ctrl.search('backup', 'en');
    assert.deepEqual(states, ['loading', 'ready']);
    assert.equal(ctrl.getActiveHit()?.title, 'Quick Start');

    ctrl.moveSelection('down');
    assert.equal(ctrl.getActiveHit()?.title, 'Backup');
    ctrl.moveSelection('down');
    assert.equal(ctrl.getActiveHit()?.title, 'Arch');
    ctrl.moveSelection('down'); // wrap to start
    assert.equal(ctrl.getActiveHit()?.title, 'Quick Start');
    ctrl.moveSelection('up'); // wrap to end
    assert.equal(ctrl.getActiveHit()?.title, 'Arch');

    ctrl.reset();
    assert.equal(ctrl.getSnapshot().state, 'idle');
    assert.equal(ctrl.getActiveHit(), null);
  });

  it('handles empty, dev-unavailable, and out-of-order async responses safely', async () => {
    const emptyCtrl = createSearchController({ async search() { return []; } });
    const emptySnap = await emptyCtrl.search('nonexistent', 'en');
    assert.equal(emptySnap.state, 'empty');
    assert.equal(emptySnap.activeIndex, -1);

    const devCtrl = createSearchController({ async search() { return null; } });
    const devSnap = await devCtrl.search('backup', 'en');
    assert.equal(devSnap.state, 'dev-unavailable');

    // Race-condition test: older slow response must NOT overwrite newer fast response
    let resolveSlow!: (v: SearchHit[]) => void;
    const raceCtrl = createSearchController({
      search(q) {
        if (q === 'slow') {
          return new Promise<SearchHit[]>((resolve) => { resolveSlow = resolve; });
        }
        return Promise.resolve([{ url: '/dsh-config-manager-website/en/docs/quick-start/', title: 'Fast Result', excerpt: '' }]);
      },
    });
    const slowPromise = raceCtrl.search('slow', 'en');
    await raceCtrl.search('fast', 'en');
    assert.equal(raceCtrl.getActiveHit()?.title, 'Fast Result');

    resolveSlow([{ url: '/dsh-config-manager-website/en/old/', title: 'Stale Slow', excerpt: '' }]);
    await slowPromise;
    assert.equal(raceCtrl.getActiveHit()?.title, 'Fast Result');
  });
});
