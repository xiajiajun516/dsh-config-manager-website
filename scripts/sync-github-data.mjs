#!/usr/bin/env node
/**
 * Build-time & scheduled GitHub metadata + releases sync script (ADR-005).
 * Fetches ONLY:
 *   - GET /repos/xiajiajun516/dsh-config-manager
 *   - GET /repos/xiajiajun516/dsh-config-manager/releases?per_page=30
 *
 * Guarantees:
 *   - Zero npm download API requests.
 *   - Least-privilege optional GITHUB_TOKEN (never printed/logged).
 *   - Never overwrites a valid prior snapshot on network, rate-limit, or empty/malformed responses.
 *   - Emits Release Review Checklist to GITHUB_STEP_SUMMARY/stdout when latest tag changes.
 *   - Skips noisy fetchedAt-only writes unless data changed or snapshot is >= 3 days old.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_REPO = 'xiajiajun516/dsh-config-manager';
const DEFAULT_URL = `https://github.com/${DEFAULT_REPO}`;
const API_BASE = `https://api.github.com/repos/${DEFAULT_REPO}`;
const TIMEOUT_MS = 15_000;
const REFRESH_AFTER_DAYS = 3;

export function sanitizeReleaseBody(input) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/<(script|iframe|object|embed|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|iframe|object|embed|style)\b[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^"']*\2/gi, '$1=$2#$2')
    .replace(/\r\n/g, '\n')
    .trim();
}

function isNonNegativeInt(v) {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0;
}

function isGitHubHttpsUrl(v) {
  return typeof v === 'string' && /^https:\/\/github\.com\//i.test(v);
}

function normalizeRelease(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.draft === true) return null;
  const tag = typeof raw.tag_name === 'string' ? raw.tag_name.trim() : (typeof raw.tag === 'string' ? raw.tag.trim() : '');
  const publishedAt = typeof raw.published_at === 'string' ? raw.published_at : (typeof raw.publishedAt === 'string' ? raw.publishedAt : '');
  const url = typeof raw.html_url === 'string' ? raw.html_url : (typeof raw.url === 'string' ? raw.url : '');
  if (!tag || !publishedAt || Number.isNaN(Date.parse(publishedAt)) || !isGitHubHttpsUrl(url)) return null;
  const version = tag.replace(/^v/i, '');
  const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : tag;
  return {
    tag,
    version,
    name,
    publishedAt,
    prerelease: raw.prerelease === true,
    url,
    body: sanitizeReleaseBody(typeof raw.body === 'string' ? raw.body : ''),
  };
}

export function validateReleasesPayload(rawList, fetchedAt) {
  if (!Array.isArray(rawList)) return null;
  const releases = [];
  for (const item of rawList) {
    const norm = normalizeRelease(item);
    if (norm) releases.push(norm);
  }
  if (releases.length === 0) return null;
  return {
    status: 'ok',
    fetchedAt,
    repo: DEFAULT_REPO,
    releases,
  };
}

export function validateGitHubPayload(rawRepo, releasesSnapshot, fetchedAt) {
  if (!rawRepo || typeof rawRepo !== 'object') return null;
  const stars = isNonNegativeInt(rawRepo.stargazers_count) ? rawRepo.stargazers_count : null;
  const forks = isNonNegativeInt(rawRepo.forks_count) ? rawRepo.forks_count : null;
  if (stars === null && forks === null) return null;
  const license = rawRepo.license && typeof rawRepo.license.spdx_id === 'string' && rawRepo.license.spdx_id.trim()
    ? rawRepo.license.spdx_id.trim()
    : 'MIT';
  const defaultBranch = typeof rawRepo.default_branch === 'string' && rawRepo.default_branch.trim()
    ? rawRepo.default_branch.trim()
    : 'main';
  const firstStable = releasesSnapshot?.releases?.find((r) => !r.prerelease) || releasesSnapshot?.releases?.[0] || null;
  const latestRelease = firstStable
    ? {
        tag: firstStable.tag,
        version: firstStable.version,
        name: firstStable.name,
        publishedAt: firstStable.publishedAt,
        prerelease: firstStable.prerelease,
        url: firstStable.url,
      }
    : null;
  return {
    status: 'ok',
    fetchedAt,
    repo: typeof rawRepo.full_name === 'string' && rawRepo.full_name.trim() ? rawRepo.full_name.trim() : DEFAULT_REPO,
    url: isGitHubHttpsUrl(rawRepo.html_url) ? rawRepo.html_url : DEFAULT_URL,
    stars,
    forks,
    license,
    defaultBranch,
    latestRelease,
  };
}

export function isValidExistingGitHubSnapshot(obj) {
  return Boolean(
    obj &&
      typeof obj === 'object' &&
      obj.status === 'ok' &&
      (isNonNegativeInt(obj.stars) || isNonNegativeInt(obj.forks) || obj.latestRelease),
  );
}

export function isValidExistingReleasesSnapshot(obj) {
  return Boolean(
    obj &&
      typeof obj === 'object' &&
      obj.status === 'ok' &&
      Array.isArray(obj.releases) &&
      obj.releases.length > 0,
  );
}

export function hasSemanticChange(prev, next) {
  if (!prev || typeof prev !== 'object') return true;
  const stripTime = (x) => {
    if (!x || typeof x !== 'object') return x;
    const { fetchedAt: _ignored, ...rest } = x;
    return rest;
  };
  return JSON.stringify(stripTime(prev)) !== JSON.stringify(stripTime(next));
}

function isOlderThanDays(iso, nowMs, days) {
  const ts = Date.parse(iso || '');
  if (Number.isNaN(ts)) return true;
  return nowMs - ts >= days * 86_400_000;
}

export function formatReleaseReviewChecklist(prevTag, nextTag) {
  return [
    `## New Upstream Release Detected: \`${nextTag}\` (previous: \`${prevTag || 'none'}\`)`,
    '',
    '- [ ] Verify `engines.node` and `engines.dsh` compatibility changes.',
    '- [ ] Verify installation commands in `src/content/docs/{zh-cn,en}/installation.md`.',
    '- [ ] Check if CLI commands (`src/cli/help.ts`), config sections (`src/schema/section-registry.ts`), or Agent tools (`src/core/model-tools.ts`) changed.',
    '- [ ] Check if feature status badges in `audit/feature-matrix.md` need updating.',
    '- [ ] After manual review, bump `lastVerified` and `sourceHash` across both `zh-cn` and `en` files together.',
    '',
  ].join('\n');
}

function readJsonSafe(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

export async function fetchWithRetry(url, options = {}) {
  const {
    fetchImpl = globalThis.fetch,
    token = process.env.GITHUB_TOKEN || '',
    retries = 2,
    delaysMs = [1000, 3000],
    timeoutMs = TIMEOUT_MS,
    sleepImpl = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  } = options;

  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'dsh-config-manager-website-sync',
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let lastErr = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const resp = await fetchImpl(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
      if (resp.ok) {
        return await resp.json();
      }
      // Never hammer rate-limited or client-error endpoints.
      if (resp.status === 403 || resp.status === 429 || (resp.status >= 400 && resp.status < 500)) {
        const err = new Error(`HTTP ${resp.status} for ${url}`);
        err.noRetry = true;
        throw err;
      }
      lastErr = new Error(`HTTP ${resp.status} for ${url}`);
      if (![502, 503, 504].includes(resp.status) || attempt === retries) {
        throw lastErr;
      }
    } catch (err) {
      if (err && err.noRetry) throw err;
      lastErr = err;
      if (attempt === retries) throw lastErr;
    }
    const wait = delaysMs[attempt] ?? delaysMs[delaysMs.length - 1] ?? 1000;
    await sleepImpl(wait);
  }
  throw lastErr;
}

export function createUnavailableGitHub(nowIso) {
  return {
    status: 'unavailable',
    fetchedAt: nowIso,
    repo: DEFAULT_REPO,
    url: DEFAULT_URL,
    stars: null,
    forks: null,
    license: 'MIT',
    defaultBranch: 'main',
    latestRelease: null,
  };
}

export function createUnavailableReleases(nowIso) {
  return {
    status: 'unavailable',
    fetchedAt: nowIso,
    repo: DEFAULT_REPO,
    releases: [],
  };
}

export async function syncGitHubData(options = {}) {
  const {
    dataDir = path.join(ROOT, 'src', 'data'),
    dryRun = false,
    nowMs = Date.now(),
    fetchImpl = globalThis.fetch,
    token = process.env.GITHUB_TOKEN || '',
    sleepImpl,
    logger = console,
    summaryPath = process.env.GITHUB_STEP_SUMMARY || '',
  } = options;

  const nowIso = new Date(nowMs).toISOString();
  const githubPath = path.join(dataDir, 'github.json');
  const releasesPath = path.join(dataDir, 'releases.json');
  const prevGitHub = readJsonSafe(githubPath);
  const prevReleases = readJsonSafe(releasesPath);

  let nextReleases = null;
  let nextGitHub = null;
  let releaseError = null;
  let repoError = null;

  try {
    const rawRel = await fetchWithRetry(`${API_BASE}/releases?per_page=30`, { fetchImpl, token, sleepImpl });
    nextReleases = validateReleasesPayload(rawRel, nowIso);
    if (!nextReleases) releaseError = new Error('GitHub Releases response empty or invalid');
  } catch (err) {
    releaseError = err;
  }

  try {
    const rawRepo = await fetchWithRetry(API_BASE, { fetchImpl, token, sleepImpl });
    nextGitHub = validateGitHubPayload(rawRepo, nextReleases || prevReleases, nowIso);
    if (!nextGitHub) repoError = new Error('GitHub repo metadata response invalid');
  } catch (err) {
    repoError = err;
  }

  const result = {
    githubUpdated: false,
    releasesUpdated: false,
    githubPreserved: false,
    releasesPreserved: false,
    newReleaseTag: null,
    warnings: [],
  };

  if (nextReleases) {
    const changed = hasSemanticChange(prevReleases, nextReleases);
    const shouldRefresh = isOlderThanDays(prevReleases?.fetchedAt, nowMs, REFRESH_AFTER_DAYS);
    if (changed || shouldRefresh || !isValidExistingReleasesSnapshot(prevReleases)) {
      if (!dryRun) {
        fs.mkdirSync(dataDir, { recursive: true });
        fs.writeFileSync(releasesPath, `${JSON.stringify(nextReleases, null, 2)}\n`, 'utf8');
      }
      result.releasesUpdated = true;
    }
  } else {
    result.warnings.push(`releases sync failed: ${releaseError?.message || 'unknown error'}`);
    if (isValidExistingReleasesSnapshot(prevReleases)) {
      result.releasesPreserved = true;
      logger.warn(`[sync] Preserving existing valid releases.json (fetchedAt=${prevReleases.fetchedAt}): ${releaseError?.message}`);
    } else if (!dryRun) {
      fs.mkdirSync(dataDir, { recursive: true });
      fs.writeFileSync(releasesPath, `${JSON.stringify(createUnavailableReleases(nowIso), null, 2)}\n`, 'utf8');
      result.releasesUpdated = true;
    }
  }

  if (nextGitHub) {
    const changed = hasSemanticChange(prevGitHub, nextGitHub);
    const shouldRefresh = isOlderThanDays(prevGitHub?.fetchedAt, nowMs, REFRESH_AFTER_DAYS);
    if (changed || shouldRefresh || !isValidExistingGitHubSnapshot(prevGitHub)) {
      if (!dryRun) {
        fs.mkdirSync(dataDir, { recursive: true });
        fs.writeFileSync(githubPath, `${JSON.stringify(nextGitHub, null, 2)}\n`, 'utf8');
      }
      result.githubUpdated = true;
    }
  } else {
    result.warnings.push(`github metadata sync failed: ${repoError?.message || 'unknown error'}`);
    if (isValidExistingGitHubSnapshot(prevGitHub)) {
      result.githubPreserved = true;
      logger.warn(`[sync] Preserving existing valid github.json (fetchedAt=${prevGitHub.fetchedAt}): ${repoError?.message}`);
    } else if (!dryRun) {
      fs.mkdirSync(dataDir, { recursive: true });
      fs.writeFileSync(githubPath, `${JSON.stringify(createUnavailableGitHub(nowIso), null, 2)}\n`, 'utf8');
      result.githubUpdated = true;
    }
  }

  const prevTag = prevGitHub?.latestRelease?.tag || null;
  const nextTag = nextGitHub?.latestRelease?.tag || null;
  if (nextTag && nextTag !== prevTag) {
    result.newReleaseTag = nextTag;
    const checklist = formatReleaseReviewChecklist(prevTag, nextTag);
    logger.log(checklist);
    if (summaryPath && !dryRun) {
      fs.appendFileSync(summaryPath, `${checklist}\n`, 'utf8');
    }
  }

  logger.log(
    `[sync] Done (dryRun=${dryRun}): githubUpdated=${result.githubUpdated}, releasesUpdated=${result.releasesUpdated}, githubPreserved=${result.githubPreserved}, releasesPreserved=${result.releasesPreserved}`,
  );
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const dryRun = process.argv.includes('--dry-run');
  syncGitHubData({ dryRun }).catch((err) => {
    console.error(`[sync] Unexpected failure: ${err.message}`);
    process.exit(1);
  });
}
