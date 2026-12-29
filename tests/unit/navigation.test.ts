import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSidebarGroups,
  computePrevNext,
  sortNavEntries,
  type GroupLabels,
  type NavEntry,
} from '../../src/lib/navigation.ts';

const LABELS: GroupLabels = {
  docsGettingStarted: 'Getting Started',
  docsCoreGuides: 'Core Guides',
  docsSafetyHelp: 'Safety & Help',
  featuresCore: 'Core Capabilities',
  devArchitecture: 'Architecture',
  devGettingInvolved: 'Getting Involved',
  devSpecs: 'Contracts & Extensions',
  devQualityRelease: 'Testing & Release',
};

describe('docs navigation & pagination helpers', () => {
  const entries: NavEntry[] = [
    { slug: 'faq', title: 'FAQ', order: 130, href: '/en/docs/faq/' },
    { slug: 'quick-start', title: 'Quick Start', order: 30, href: '/en/docs/quick-start/' },
    { slug: 'introduction', title: 'Intro', order: 10, href: '/en/docs/introduction/' },
    { slug: 'alpha', title: 'Alpha', order: 10, href: '/en/docs/alpha/' },
  ];

  it('sorts deterministically by order then slug', () => {
    assert.deepEqual(
      sortNavEntries(entries).map((e) => e.slug),
      ['alpha', 'introduction', 'quick-start', 'faq']
    );
  });

  it('groups entries into canonical sidebar rails and omits empty groups', () => {
    const groups = buildSidebarGroups('docs', 'en', entries, LABELS);
    assert.deepEqual(groups.map((g) => g.title), ['Getting Started', 'Safety & Help']);
    assert.equal(groups[0]?.items.length, 3);
    assert.equal(groups[1]?.items.length, 1);

    const featGroups = buildSidebarGroups('features', 'en', [entries[1]!], LABELS);
    assert.deepEqual(featGroups.map((g) => g.title), ['Core Capabilities']);
  });

  it('computes prev/next pagination for start, middle, end, and missing slugs', () => {
    assert.equal(computePrevNext(entries, 'alpha').prev, null);
    assert.equal(computePrevNext(entries, 'alpha').next?.slug, 'introduction');
    assert.equal(computePrevNext(entries, 'quick-start').prev?.slug, 'introduction');
    assert.equal(computePrevNext(entries, 'quick-start').next?.slug, 'faq');
    assert.equal(computePrevNext(entries, 'faq').next, null);
    assert.deepEqual(computePrevNext(entries, 'does-not-exist'), { prev: null, next: null });
  });
});
