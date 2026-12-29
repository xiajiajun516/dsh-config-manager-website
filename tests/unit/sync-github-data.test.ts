import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  formatReleaseReviewChecklist,
  syncGitHubData,
} from '../../scripts/sync-github-data.mjs';

const VALID_REPO = {
  full_name: 'xiajiajun516/dsh-config-manager',
  html_url: 'https://github.com/xiajiajun516/dsh-config-manager',
  stargazers_count: 500,
  forks_count: 35,
  license: { spdx_id: 'MIT' },
  default_branch: 'main',
};

const VALID_RELEASES = [
  {
    tag_name: 'v0.21.0-rc.1',
    name: 'v0.21.0 RC1',
    published_at: '2026-12-30T10:00:00Z',
    draft: false,
    prerelease: true,
    html_url: 'https://github.com/xiajiajun516/dsh-config-manager/releases/tag/v0.21.0-rc.1',
    body: 'RC notes <script>alert(1)</script>',
  },
  {
    tag_name: 'v0.20.9-draft',
    name: 'Draft',
    published_at: '2026-12-30T09:00:00Z',
    draft: true,
    prerelease: false,
    html_url: 'https://github.com/xiajiajun516/dsh-config-manager/releases/tag/v0.20.9-draft',
    body: 'Should be dropped',
  },
  {
    tag_name: 'v0.20.0',
    name: 'DSH Config Manager v0.20.0',
    published_at: '2026-12-29T14:56:12Z',
    draft: false,
    prerelease: false,
    html_url: 'https://github.com/xiajiajun516/dsh-config-manager/releases/tag/v0.20.0',
    body: 'Release note <img src=x onerror="evil()" /> [bad](javascript:alert(1))',
  },
];

function mkTmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'dcm-sync-test-'));
}

function silentLogger() {
  return { log() {}, warn() {}, error() {} };
}

function jsonResp(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

describe('scripts/sync-github-data.mjs', () => {
  it('writes schema-valid snapshots, drops drafts, keeps prereleases, and sanitizes release bodies', async () => {
    const dir = mkTmpDir();
    try {
      const res = await syncGitHubData({
        dataDir: dir,
        nowMs: Date.parse('2026-12-30T12:00:00.000Z'),
        token: '',
        logger: silentLogger(),
        fetchImpl: async (url: string) => (url.includes('/releases') ? jsonResp(VALID_RELEASES) : jsonResp(VALID_REPO)),
      });

      assert.equal(res.githubUpdated, true);
      assert.equal(res.releasesUpdated, true);
      assert.equal(res.newReleaseTag, 'v0.20.0');

      const gh = JSON.parse(fs.readFileSync(path.join(dir, 'github.json'), 'utf8'));
      const rel = JSON.parse(fs.readFileSync(path.join(dir, 'releases.json'), 'utf8'));
      assert.equal(gh.status, 'ok');
      assert.equal(gh.stars, 500);
      assert.equal(gh.latestRelease.tag, 'v0.20.0');
      assert.equal('npmDownloads' in gh, false);
      assert.equal(rel.releases.length, 2);
      assert.equal(rel.releases[0].prerelease, true);
      assert.ok(!rel.releases[0].body.includes('<script'));
      assert.ok(!rel.releases[1].body.includes('onerror'));
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('retries on HTTP 503 and preserves prior valid snapshots when retries exhaust', async () => {
    const dir = mkTmpDir();
    let calls = 0;
    const prevFetchedAt = '2026-12-29T18:34:40.000Z';
    try {
      fs.writeFileSync(path.join(dir, 'github.json'), JSON.stringify({ status: 'ok', fetchedAt: prevFetchedAt, stars: 469, forks: 31, latestRelease: { tag: 'v0.20.0' } }));
      fs.writeFileSync(path.join(dir, 'releases.json'), JSON.stringify({ status: 'ok', fetchedAt: prevFetchedAt, releases: [{ tag: 'v0.20.0' }] }));

      const res = await syncGitHubData({
        dataDir: dir,
        nowMs: Date.parse('2026-12-30T12:00:00.000Z'),
        token: '',
        logger: silentLogger(),
        sleepImpl: async () => {},
        fetchImpl: async () => {
          calls++;
          return jsonResp({}, 503);
        },
      });

      assert.equal(calls, 6); // 3 attempts * 2 endpoints
      assert.equal(res.githubPreserved, true);
      assert.equal(res.releasesPreserved, true);
      const gh = JSON.parse(fs.readFileSync(path.join(dir, 'github.json'), 'utf8'));
      assert.equal(gh.fetchedAt, prevFetchedAt);
      assert.equal(gh.stars, 469);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('does NOT retry on HTTP 403/429 rate limits and preserves prior snapshots', async () => {
    const dir = mkTmpDir();
    let calls = 0;
    const prevFetchedAt = '2026-12-29T18:34:40.000Z';
    try {
      fs.writeFileSync(path.join(dir, 'github.json'), JSON.stringify({ status: 'ok', fetchedAt: prevFetchedAt, stars: 469, forks: 31 }));
      fs.writeFileSync(path.join(dir, 'releases.json'), JSON.stringify({ status: 'ok', fetchedAt: prevFetchedAt, releases: [{ tag: 'v0.20.0' }] }));

      await syncGitHubData({
        dataDir: dir,
        nowMs: Date.parse('2026-12-30T12:00:00.000Z'),
        token: '',
        logger: silentLogger(),
        sleepImpl: async () => {},
        fetchImpl: async (url: string) => {
          calls++;
          return jsonResp({}, url.includes('/releases') ? 429 : 403);
        },
      });

      assert.equal(calls, 2);
      const gh = JSON.parse(fs.readFileSync(path.join(dir, 'github.json'), 'utf8'));
      assert.equal(gh.fetchedAt, prevFetchedAt);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('rejects empty releases array and malformed repo payloads without overwriting valid snapshots', async () => {
    const dir = mkTmpDir();
    const prevFetchedAt = '2026-12-29T18:34:40.000Z';
    try {
      fs.writeFileSync(path.join(dir, 'github.json'), JSON.stringify({ status: 'ok', fetchedAt: prevFetchedAt, stars: 469, forks: 31 }));
      fs.writeFileSync(path.join(dir, 'releases.json'), JSON.stringify({ status: 'ok', fetchedAt: prevFetchedAt, releases: [{ tag: 'v0.20.0' }] }));

      const res = await syncGitHubData({
        dataDir: dir,
        nowMs: Date.parse('2026-12-30T12:00:00.000Z'),
        token: '',
        logger: silentLogger(),
        fetchImpl: async (url: string) => (url.includes('/releases') ? jsonResp([]) : jsonResp({ unexpected: true })),
      });

      assert.equal(res.githubPreserved, true);
      assert.equal(res.releasesPreserved, true);
      const rel = JSON.parse(fs.readFileSync(path.join(dir, 'releases.json'), 'utf8'));
      assert.equal(rel.releases.length, 1);
      assert.equal(rel.fetchedAt, prevFetchedAt);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('writes unavailable status when no prior snapshot exists and API fails', async () => {
    const dir = mkTmpDir();
    try {
      await syncGitHubData({
        dataDir: dir,
        nowMs: Date.parse('2026-12-30T12:00:00.000Z'),
        token: '',
        logger: silentLogger(),
        fetchImpl: async () => jsonResp({}, 403),
      });

      const gh = JSON.parse(fs.readFileSync(path.join(dir, 'github.json'), 'utf8'));
      const rel = JSON.parse(fs.readFileSync(path.join(dir, 'releases.json'), 'utf8'));
      assert.equal(gh.status, 'unavailable');
      assert.equal(gh.stars, null);
      assert.equal(rel.status, 'unavailable');
      assert.deepEqual(rel.releases, []);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('skips noisy writes when data is unchanged and fresh, and writes checklist on tag change', async () => {
    const dir = mkTmpDir();
    const summaryFile = path.join(dir, 'summary.md');
    try {
      await syncGitHubData({
        dataDir: dir,
        nowMs: Date.parse('2026-12-30T00:00:00.000Z'),
        token: '',
        logger: silentLogger(),
        fetchImpl: async (url: string) => (url.includes('/releases') ? jsonResp(VALID_RELEASES) : jsonResp(VALID_REPO)),
      });

      const second = await syncGitHubData({
        dataDir: dir,
        nowMs: Date.parse('2026-12-30T12:00:00.000Z'),
        token: '',
        logger: silentLogger(),
        fetchImpl: async (url: string) => (url.includes('/releases') ? jsonResp(VALID_RELEASES) : jsonResp(VALID_REPO)),
      });
      assert.equal(second.githubUpdated, false);
      assert.equal(second.releasesUpdated, false);

      const bumpedReleases = [
        { ...VALID_RELEASES[2], tag_name: 'v0.21.0', name: 'DSH Config Manager v0.21.0', published_at: '2026-12-31T00:00:00Z' },
        ...VALID_RELEASES,
      ];
      const third = await syncGitHubData({
        dataDir: dir,
        nowMs: Date.parse('2026-12-31T01:00:00.000Z'),
        token: '',
        summaryPath: summaryFile,
        logger: silentLogger(),
        fetchImpl: async (url: string) => (url.includes('/releases') ? jsonResp(bumpedReleases) : jsonResp(VALID_REPO)),
      });
      assert.equal(third.newReleaseTag, 'v0.21.0');
      const summary = fs.readFileSync(summaryFile, 'utf8');
      assert.ok(summary.includes('v0.21.0'));
      assert.ok(summary.includes('v0.20.0'));
      assert.ok(formatReleaseReviewChecklist('v0.20.0', 'v0.21.0').includes('sourceHash'));
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
