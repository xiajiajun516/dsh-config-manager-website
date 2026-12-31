import rawGitHub from '../data/github.json' with { type: 'json' };
import rawReleases from '../data/releases.json' with { type: 'json' };
import rawReleaseSummaries from '../data/release-summaries.json' with { type: 'json' };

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

export interface ReleaseDigest {
  summary: string;
  highlights: string[];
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

export function loadReleasesSnapshot(): ReleasesSnapshot {
  return validateReleasesSnapshot(rawReleases);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInlineMarkdown(escaped: string): string {
  const codeSpans: string[] = [];
  let out = escaped.replace(/`([^`]+)`/g, (_m, code: string) => {
    const idx = codeSpans.push(`<code>${code}</code>`) - 1;
    return `\uE000CODE${idx}\uE000`;
  });

  out = out.replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, (_m, label: string, url: string) => {
    return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });
  out = out.replace(/\[([^\]]+)\]\((?:javascript|vbscript|data):[^)]*\)/gi, '$1');
  out = out.replace(/(^|[\s(])(https:\/\/[^\s)<]+)/g, (_m, prefix: string, url: string) => {
    return `${prefix}<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  return out.replace(/\uE000CODE(\d+)\uE000/g, (_m, idx: string) => codeSpans[Number(idx)] ?? '');
}

/**
 * Safely render GitHub Release Markdown to HTML:
 * 1) Strips unsafe HTML/event handlers/dangerous protocols.
 * 2) Escapes all remaining HTML characters so zero arbitrary tags can survive.
 * 3) Converts only safe Markdown constructs (headings, lists, code, bold, https links).
 */
export function renderSafeReleaseMarkdown(raw: string, headingLevel: 2 | 3 | 4 = 3): string {
  const cleaned = sanitizeReleaseHtml(raw).replace(/\r\n/g, '\n').trim();
  if (!cleaned) return '';

  const lines = cleaned.split('\n');
  const html: string[] = [];
  let inList = false;
  let inFence = false;
  let fenceLines: string[] = [];
  let inQuote = false;
  let quoteParagraphs: string[] = [];
  let quoteLines: string[] = [];

  const closeList = () => {
    if (inList) {
      html.push('</ul>');
      inList = false;
    }
  };

  const flushQuoteParagraph = () => {
    if (quoteLines.length > 0) {
      quoteParagraphs.push(`<p>${renderInlineMarkdown(escapeHtml(quoteLines.join(' ')))}</p>`);
      quoteLines = [];
    }
  };

  const closeQuote = () => {
    if (!inQuote) return;
    flushQuoteParagraph();
    html.push(`<blockquote>${quoteParagraphs.join('')}</blockquote>`);
    quoteParagraphs = [];
    inQuote = false;
  };

  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      closeList();
      closeQuote();
      if (!inFence) {
        inFence = true;
        fenceLines = [];
      } else {
        html.push(`<pre><code>${escapeHtml(fenceLines.join('\n'))}</code></pre>`);
        inFence = false;
      }
      continue;
    }

    if (inFence) {
      fenceLines.push(line);
      continue;
    }

    const quoteMatch = /^\s*>\s?(.*)$/.exec(line);
    if (quoteMatch) {
      closeList();
      inQuote = true;
      const content = (quoteMatch[1] ?? '').trim();
      if (content === '') flushQuoteParagraph();
      else quoteLines.push(content);
      continue;
    }
    closeQuote();

    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      continue;
    }

    const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      closeList();
      html.push(`<h${headingLevel}>${renderInlineMarkdown(escapeHtml(headingMatch[1] ?? ''))}</h${headingLevel}>`);
      continue;
    }

    const listMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (listMatch) {
      if (!inList) {
        html.push('<ul>');
        inList = true;
      }
      html.push(`<li>${renderInlineMarkdown(escapeHtml(listMatch[1] ?? ''))}</li>`);
      continue;
    }

    closeList();
    html.push(`<p>${renderInlineMarkdown(escapeHtml(trimmed))}</p>`);
  }

  closeList();
  closeQuote();
  if (inFence && fenceLines.length > 0) {
    html.push(`<pre><code>${escapeHtml(fenceLines.join('\n'))}</code></pre>`);
  }
  return html.join('\n');
}

const SUMMARY_MAX_CHARS = 240;
const HIGHLIGHT_MAX_CHARS = 160;
const HIGHLIGHT_LIMIT = 4;
const CJK_RE = /[\u3400-\u9fff]/g;
const LATIN_RE = /[A-Za-z]/g;
const CJK_ANY_RE = /[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]/u;
const CJK_STRIP_RE = /[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]+/gu;
const ENGLISH_FALLBACK_SUMMARY = 'See the full release notes on GitHub.';

function sanitizeEnglishText(text: string): string {
  if (!CJK_ANY_RE.test(text)) return text;
  const latinCount = (text.match(LATIN_RE) ?? []).length;
  if (latinCount < 20) return '';
  return text
    .replace(CJK_STRIP_RE, ' ')
    .replace(/\(\s*\)/g, '')
    .replace(/（\s*）/g, '')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function truncatePlainText(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars).trimEnd()}…`;
}

function markdownToPlainText(input: string): string {
  return input
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/~~([^~]+)~~/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickLocalizedSummary(candidates: string[], lang: 'zh-cn' | 'en'): string {
  if (candidates.length === 0) return '';
  let best = candidates[0] ?? '';
  let bestScore = Number.NEGATIVE_INFINITY;
  for (const candidate of candidates) {
    const cjk = (candidate.match(CJK_RE) ?? []).length;
    const latin = (candidate.match(LATIN_RE) ?? []).length;
    const score = lang === 'en' ? latin - cjk * 2 : cjk * 2 - latin;
    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return best;
}

/**
 * Derive a compact, index-safe digest for a Release without altering the full body.
 * The summary is chosen from the leading blockquote paragraphs by locale; highlights
 * come from the first bullet items (picking bilingual continuation lines per locale,
 * and falling back to section headings).
 */
export function summarizeRelease(rawBody: string, lang: 'zh-cn' | 'en' = 'en'): ReleaseDigest {
  const cleaned = sanitizeReleaseHtml(typeof rawBody === 'string' ? rawBody : '').replace(/\r\n/g, '\n');
  if (!cleaned.trim()) return { summary: '', highlights: [] };

  const lines = cleaned.split('\n');
  const quoteParagraphs: string[] = [];
  const paragraphs: string[] = [];
  const bullets: string[] = [];
  const headings: string[] = [];
  let quoteLines: string[] = [];
  let paragraphLines: string[] = [];
  let currentBulletSegments: string[] = [];
  let inFence = false;

  const flushQuote = () => {
    if (quoteLines.length === 0) return;
    const plain = markdownToPlainText(quoteLines.join(' '));
    if (plain) quoteParagraphs.push(plain);
    quoteLines = [];
  };

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;
    const plain = markdownToPlainText(paragraphLines.join(' '));
    if (plain) paragraphs.push(plain);
    paragraphLines = [];
  };

  const flushBullet = () => {
    if (currentBulletSegments.length === 0) return;
    if (currentBulletSegments.length === 1) {
      bullets.push(currentBulletSegments[0] ?? '');
    } else {
      const picked = pickLocalizedSummary(currentBulletSegments, lang);
      const finalBullet = lang === 'en' ? sanitizeEnglishText(picked) || picked : picked;
      if (finalBullet) bullets.push(finalBullet);
    }
    currentBulletSegments = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^```/.test(trimmed)) {
      flushQuote();
      flushParagraph();
      flushBullet();
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const quoteMatch = /^\s*>\s?(.*)$/.exec(line);
    if (quoteMatch) {
      flushParagraph();
      flushBullet();
      const content = (quoteMatch[1] ?? '').trim();
      if (content === '') flushQuote();
      else quoteLines.push(content);
      continue;
    }
    flushQuote();

    if (!trimmed) {
      flushParagraph();
      flushBullet();
      continue;
    }

    const headingMatch = /^#{1,6}\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      flushParagraph();
      flushBullet();
      const plain = markdownToPlainText(headingMatch[1] ?? '');
      if (plain) headings.push(plain);
      continue;
    }

    const bulletMatch = /^[-*]\s+(.+)$/.exec(trimmed);
    if (bulletMatch) {
      flushParagraph();
      flushBullet();
      const plain = markdownToPlainText(bulletMatch[1] ?? '');
      if (plain) currentBulletSegments.push(plain);
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushParagraph();
      flushBullet();
      continue;
    }

    if (currentBulletSegments.length > 0 && /^\s{2,}(.+)$/.test(line)) {
      const plain = markdownToPlainText(trimmed);
      if (plain) currentBulletSegments.push(plain);
      continue;
    }

    flushBullet();
    paragraphLines.push(trimmed);
  }
  flushQuote();
  flushParagraph();
  flushBullet();

  let summarySource = pickLocalizedSummary(quoteParagraphs, lang) || pickLocalizedSummary(paragraphs, lang) || '';
  if (lang === 'en' && summarySource && CJK_ANY_RE.test(summarySource)) {
    summarySource = sanitizeEnglishText(summarySource) || ENGLISH_FALLBACK_SUMMARY;
  }
  const highlightSource = bullets.length > 0 ? bullets : headings;
  return {
    summary: truncatePlainText(summarySource, SUMMARY_MAX_CHARS),
    highlights: highlightSource.slice(0, HIGHLIGHT_LIMIT).map((item) => truncatePlainText(item, HIGHLIGHT_MAX_CHARS)),
  };
}

export interface ReleaseDigestEntry {
  'zh-cn': ReleaseDigest;
  en: ReleaseDigest;
}

interface ReleaseSummariesFile {
  releases?: Array<{
    tag?: unknown;
    'zh-cn'?: unknown;
    en?: unknown;
  }>;
}

function normalizeDigest(raw: unknown): ReleaseDigest | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as { summary?: unknown; highlights?: unknown };
  const summary = typeof obj.summary === 'string' ? obj.summary.trim() : '';
  const highlights = Array.isArray(obj.highlights)
    ? obj.highlights
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean)
    : [];
  if (!summary || highlights.length === 0) return null;
  return { summary, highlights };
}

let releaseDigestCache: Map<string, ReleaseDigestEntry> | null = null;

/** Load the maintainer-curated, site-localized release digests keyed by uppercase-exact tag. */
export function loadReleaseDigests(): Map<string, ReleaseDigestEntry> {
  if (releaseDigestCache) return releaseDigestCache;
  const map = new Map<string, ReleaseDigestEntry>();
  const raw = rawReleaseSummaries as unknown as ReleaseSummariesFile;
  for (const item of raw.releases ?? []) {
    if (!item || typeof item.tag !== 'string') continue;
    const zh = normalizeDigest(item['zh-cn']);
    const en = normalizeDigest(item.en);
    if (zh && en) map.set(item.tag.trim(), { 'zh-cn': zh, en });
  }
  releaseDigestCache = map;
  return map;
}

/**
 * Return the curated bilingual digest for a release, falling back to the
 * automatic derivation only when no curated entry exists (CI checks coverage).
 */
export function getReleaseDigest(tag: string, lang: 'zh-cn' | 'en', fallbackBody = ''): ReleaseDigest {
  const curated = loadReleaseDigests().get(tag);
  if (curated) return curated[lang];
  return summarizeRelease(fallbackBody, lang);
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
