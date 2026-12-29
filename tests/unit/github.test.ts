import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isSnapshotStale,
  loadGitHubSnapshot,
  loadReleasesSnapshot,
  renderSafeReleaseMarkdown,
  sanitizeReleaseHtml,
  validateGitHubSnapshot,
  validateReleasesSnapshot,
} from '../../src/lib/github.ts';

describe('GitHub snapshot validation & safety', () => {
  const nowMs = Date.parse('2026-12-30T00:00:00.000Z');

  it('accepts valid verified GitHub snapshot and computes staleness', () => {
    const snap = validateGitHubSnapshot(
      {
        status: 'ok',
        fetchedAt: '2026-12-29T18:00:00.000Z',
        repo: 'xiajiajun516/dsh-config-manager',
        url: 'https://github.com/xiajiajun516/dsh-config-manager',
        stars: 469,
        forks: 31,
        license: 'MIT',
        defaultBranch: 'main',
        latestRelease: {
          tag: 'v0.20.0',
          version: '0.20.0',
          name: 'DSH Config Manager v0.20.0',
          publishedAt: '2026-12-29T14:56:12Z',
          prerelease: false,
          url: 'https://github.com/xiajiajun516/dsh-config-manager/releases/tag/v0.20.0',
        },
      },
      nowMs
    );
    assert.equal(snap.status, 'ok');
    assert.equal(snap.stars, 469);
    assert.equal(snap.forks, 31);
    assert.equal(snap.stale, false);
    assert.equal(snap.latestRelease?.tag, 'v0.20.0');
  });

  it('flags old snapshots as stale and rejects malformed/empty payloads', () => {
    assert.equal(isSnapshotStale('2026-12-01T00:00:00.000Z', nowMs), true);
    assert.equal(isSnapshotStale('invalid-date', nowMs), true);

    const empty = validateGitHubSnapshot({ status: 'ok', fetchedAt: '2026-12-29T00:00:00.000Z' }, nowMs);
    assert.equal(empty.status, 'unavailable');
    assert.equal(empty.stars, null);

    const bad = validateGitHubSnapshot(null, nowMs);
    assert.equal(bad.status, 'unavailable');

    const badReleases = validateReleasesSnapshot({ status: 'ok', fetchedAt: '2026-12-29T00:00:00.000Z', releases: [] }, nowMs);
    assert.equal(badReleases.status, 'unavailable');
  });

  it('sanitizes unsafe HTML, event handlers, and javascript: links in release bodies', () => {
    const dirty = '<p onclick="alert(1)">Fixed</p><script>evil()</script><a href="javascript:alert(2)">link</a><iframe src="https://x.test"></iframe>';
    const clean = sanitizeReleaseHtml(dirty);
    assert.equal(clean.includes('<script'), false);
    assert.equal(clean.includes('<iframe'), false);
    assert.equal(clean.includes('onclick='), false);
    assert.equal(clean.includes('javascript:'), false);
    assert.equal(clean.includes('Fixed'), true);
  });

  it('loads verified releases snapshot and safely renders Markdown while blocking XSS', () => {
    const snap = loadReleasesSnapshot();
    assert.equal(snap.status, 'ok');
    assert.ok(snap.releases.length >= 1);
    assert.equal(snap.releases[0]?.tag, 'v0.20.0');

    const md = [
      '### Highlights',
      '- Added **Git** presets with `multi-host` support',
      '- See [release](https://github.com/xiajiajun516/dsh-config-manager/releases/tag/v0.20.0)',
      '- Blocked [evil](javascript:alert(1)) <script>alert(2)</script> <img src=x onerror=alert(3)>',
      '```bash',
      'dcm verify <bundle.zip>',
      '```',
    ].join('\n');
    const html = renderSafeReleaseMarkdown(md);
    assert.ok(html.includes('<h3>Highlights</h3>'));
    assert.ok(html.includes('<strong>Git</strong>'));
    assert.ok(html.includes('<code>multi-host</code>'));
    assert.ok(html.includes('rel="noopener noreferrer"'));
    assert.ok(html.includes('&lt;bundle.zip&gt;'));
    assert.equal(/<script|<img|onerror=|javascript:/i.test(html), false);
  });

  it('renders GitHub-style blockquotes without leaking raw markers', () => {
    const md = [
      '> **Summary**: quoted release intro',
      '> continues on the next line',
      '>',
      '> Second quoted paragraph with `code`',
      '',
      'Regular paragraph.',
    ].join('\n');
    const html = renderSafeReleaseMarkdown(md);
    assert.ok(html.includes('<blockquote>'));
    assert.ok(html.includes('<strong>Summary</strong>'));
    assert.ok(html.includes('quoted release intro'));
    assert.ok(html.includes('<p>Second quoted paragraph with <code>code</code></p>'));
    assert.ok(html.includes('<p>Regular paragraph.</p>'));
    assert.equal(html.includes('&gt;'), false);
    assert.equal(html.includes('> **'), false);
  });

  it('contains the full reviewed release archive with safe, ordered entries', () => {
    const snap = loadReleasesSnapshot();
    assert.equal(snap.status, 'ok');
    assert.equal(snap.releases.length, 30);

    const tags = snap.releases.map((release) => release.tag);
    assert.equal(new Set(tags).size, tags.length, 'release tags must be unique');
    for (let i = 1; i < snap.releases.length; i++) {
      const previous = Date.parse(snap.releases[i - 1]!.publishedAt);
      const current = Date.parse(snap.releases[i]!.publishedAt);
      assert.ok(previous >= current, 'releases must be ordered newest first');
    }
    for (const release of snap.releases) {
      assert.match(release.url, /^https:\/\/github\.com\/xiajiajun516\/dsh-config-manager\/releases\/tag\//);
      assert.ok(release.body.length > 0, `${release.tag} should include its body`);
      assert.equal(/<script|<iframe|javascript:|on\w+\s*=/i.test(release.body), false, `${release.tag} body must be sanitized`);
    }

    const firstStable = snap.releases.find((release) => !release.prerelease);
    const github = loadGitHubSnapshot();
    assert.equal(github.latestRelease?.tag, firstStable?.tag);
  });
});
