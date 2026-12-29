import rawGitHub from '../data/github.json' with { type: 'json' };

export interface ReleaseSummary {
  tag: string;
  version: string;
  name: string;
  publishedAt: string;
  prerelease: boolean;
  url: string;
}

export interface GitHubSnapshot {
  status: 'ok' | 'unavailable';
  fetchedAt: string;
  repo: string;
  url: string;
  stars: number | null;
  forks: number | null;
  license: string;
  defaultBranch: string;
  latestRelease: ReleaseSummary | null;
  stale: boolean;
}

export interface ReleaseEntry extends ReleaseSummary {
  body: string;
}

export interface ReleasesSnapshot {
  status: 'ok' | 'unavailable';
  fetchedAt: string;
  repo: string;
  releases: ReleaseEntry[];
  stale: boolean;
}

const DEFAULT_REPO = 'xiajiajun516/dsh-config-manager';
const DEFAULT_URL = 'https://github.com/xiajiajun516/dsh-config-manager';
const MAX_AGE_DAYS = 7;

export function isSnapshotStale(fetchedAt: string, nowMs = Date.now(), maxAgeDays = MAX_AGE_DAYS): boolean {
  const ts = Date.parse(fetchedAt);
  if (Number.isNaN(ts)) return true;
  return nowMs - ts > maxAgeDays * 86_400_000;
}

export function createUnavailableSnapshot(nowIso = new Date().toISOString()): GitHubSnapshot {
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
    stale: true,
  };
}

function isNonNegativeInt(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0;
}

function isHttpsUrl(v: unknown): v is string {
  return typeof v === 'string' && /^https:\/\/github\.com\//i.test(v);
}

/** Validate a GitHub metadata snapshot strictly; reject malformed or empty payloads. */
export function validateGitHubSnapshot(raw: unknown, nowMs = Date.now()): GitHubSnapshot {
  if (!raw || typeof raw !== 'object') return createUnavailableSnapshot(new Date(nowMs).toISOString());
  const obj = raw as Record<string, unknown>;
  const fetchedAt = typeof obj.fetchedAt === 'string' ? obj.fetchedAt : new Date(nowMs).toISOString();
  const repo = typeof obj.repo === 'string' && obj.repo.trim() ? obj.repo.trim() : DEFAULT_REPO;
  const url = isHttpsUrl(obj.url) ? obj.url : DEFAULT_URL;
  const license = typeof obj.license === 'string' && obj.license.trim() ? obj.license.trim() : 'MIT';
  const defaultBranch = typeof obj.defaultBranch === 'string' && obj.defaultBranch.trim() ? obj.defaultBranch.trim() : 'main';

  if (obj.status !== 'ok') {
    return {
      status: 'unavailable',
      fetchedAt,
      repo,
      url,
      stars: null,
      forks: null,
      license,
      defaultBranch,
      latestRelease: null,
      stale: true,
    };
  }

  const stars = isNonNegativeInt(obj.stars) ? obj.stars : null;
  const forks = isNonNegativeInt(obj.forks) ? obj.forks : null;
  let latestRelease: ReleaseSummary | null = null;
  if (obj.latestRelease && typeof obj.latestRelease === 'object') {
    const r = obj.latestRelease as Record<string, unknown>;
    if (
      typeof r.tag === 'string' && r.tag.trim() &&
      typeof r.version === 'string' && r.version.trim() &&
      typeof r.publishedAt === 'string' && !Number.isNaN(Date.parse(r.publishedAt)) &&
      isHttpsUrl(r.url)
    ) {
      latestRelease = {
        tag: r.tag.trim(),
        version: r.version.trim(),
        name: typeof r.name === 'string' && r.name.trim() ? r.name.trim() : r.tag.trim(),
        publishedAt: r.publishedAt,
        prerelease: r.prerelease === true,
        url: r.url,
      };
    }
  }

  const hasData = stars !== null || forks !== null || latestRelease !== null;
  return {
    status: hasData ? 'ok' : 'unavailable',
    fetchedAt,
    repo,
    url,
    stars,
    forks,
    license,
    defaultBranch,
    latestRelease,
    stale: isSnapshotStale(fetchedAt, nowMs),
  };
}

/** Validate a releases snapshot; reject empty arrays as unavailable so valid prior snapshots are kept. */
export function validateReleasesSnapshot(raw: unknown, nowMs = Date.now()): ReleasesSnapshot {
  const nowIso = new Date(nowMs).toISOString();
  if (!raw || typeof raw !== 'object') {
    return { status: 'unavailable', fetchedAt: nowIso, repo: DEFAULT_REPO, releases: [], stale: true };
  }
  const obj = raw as Record<string, unknown>;
  const fetchedAt = typeof obj.fetchedAt === 'string' ? obj.fetchedAt : nowIso;
  const repo = typeof obj.repo === 'string' && obj.repo.trim() ? obj.repo.trim() : DEFAULT_REPO;
  const list = Array.isArray(obj.releases) ? obj.releases : [];
  const releases: ReleaseEntry[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    if (
      typeof r.tag === 'string' && r.tag.trim() &&
      typeof r.version === 'string' && r.version.trim() &&
      typeof r.publishedAt === 'string' && !Number.isNaN(Date.parse(r.publishedAt)) &&
      isHttpsUrl(r.url)
    ) {
      releases.push({
        tag: r.tag.trim(),
        version: r.version.trim(),
        name: typeof r.name === 'string' && r.name.trim() ? r.name.trim() : r.tag.trim(),
        publishedAt: r.publishedAt,
        prerelease: r.prerelease === true,
        url: r.url,
        body: sanitizeReleaseHtml(typeof r.body === 'string' ? r.body : ''),
      });
    }
  }
  const ok = obj.status === 'ok' && releases.length > 0;
  return {
    status: ok ? 'ok' : 'unavailable',
    fetchedAt,
    repo,
    releases,
    stale: isSnapshotStale(fetchedAt, nowMs),
  };
}

/** Strip unsafe tags, event handlers, and javascript:/data: links from release text/HTML. */
export function sanitizeReleaseHtml(input: string): string {
  return input
    .replace(/<(script|iframe|object|embed|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|iframe|object|embed|style)\b[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^"']*\2/gi, '$1=$2#$2');
}

export function loadGitHubSnapshot(): GitHubSnapshot {
  return validateGitHubSnapshot(rawGitHub);
}

export function formatIsoDate(iso: string, locale: 'zh-cn' | 'en'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === 'zh-cn' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
