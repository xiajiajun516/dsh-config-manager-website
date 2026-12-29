import type { Locale } from '../i18n/routing';

export type SearchState = 'idle' | 'loading' | 'ready' | 'empty' | 'dev-unavailable';

export interface SearchHit {
  url: string;
  title: string;
  excerpt: string;
}

export interface SearchSnapshot {
  query: string;
  state: SearchState;
  hits: SearchHit[];
  activeIndex: number;
}

export interface HighlightSegment {
  text: string;
  match: boolean;
}

export interface SearchAdapter {
  search: (query: string, lang: Locale) => Promise<SearchHit[] | null>;
}

/** Enforce strict locale URL isolation on top of Pagefind filters. */
export function filterHitsByLocale(hits: readonly SearchHit[], lang: Locale): SearchHit[] {
  const marker = `/${lang}/`;
  return hits.filter((hit) => hit.url.includes(marker));
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Split plain text into highlight segments safely (zero HTML injection).
 * Supports multi-word Latin and CJK terms case-insensitively.
 */
export function splitHighlightSegments(text: string, query: string): HighlightSegment[] {
  if (!text) return [];
  const terms = [...new Set(query.trim().split(/\s+/).filter(Boolean))]
    .sort((a, b) => b.length - a.length);
  if (terms.length === 0) return [{ text, match: false }];

  const re = new RegExp(`(${terms.map(escapeRegex).join('|')})`, 'gi');
  const out: HighlightSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      out.push({ text: text.slice(lastIndex, match.index), match: false });
    }
    out.push({ text: match[0], match: true });
    lastIndex = match.index + match[0].length;
    if (match[0].length === 0) re.lastIndex++;
  }
  if (lastIndex < text.length) {
    out.push({ text: text.slice(lastIndex), match: false });
  }
  return out;
}

/**
 * Pure stateful controller for SearchModal with race-condition protection,
 * loading/empty/dev-unavailable states, and wrap-around keyboard selection.
 */
export function createSearchController(adapter: SearchAdapter, onChange?: (snap: SearchSnapshot) => void) {
  let state: SearchState = 'idle';
  let query = '';
  let hits: SearchHit[] = [];
  let activeIndex = -1;
  let requestSeq = 0;

  function snapshot(): SearchSnapshot {
    return { query, state, hits: [...hits], activeIndex };
  }

  function emit() {
    onChange?.(snapshot());
  }

  return {
    getSnapshot: snapshot,

    async search(rawQuery: string, lang: Locale): Promise<SearchSnapshot> {
      const cleaned = rawQuery.trim();
      const seq = ++requestSeq;
      query = cleaned;
      if (!cleaned) {
        state = 'idle';
        hits = [];
        activeIndex = -1;
        emit();
        return snapshot();
      }
      state = 'loading';
      hits = [];
      activeIndex = -1;
      emit();

      const raw = await adapter.search(cleaned, lang);
      // Drop stale response if a newer query has started
      if (seq !== requestSeq) return snapshot();

      if (raw === null) {
        state = 'dev-unavailable';
        hits = [];
        activeIndex = -1;
      } else {
        const scoped = filterHitsByLocale(raw, lang);
        hits = scoped;
        if (scoped.length === 0) {
          state = 'empty';
          activeIndex = -1;
        } else {
          state = 'ready';
          activeIndex = 0;
        }
      }
      emit();
      return snapshot();
    },

    moveSelection(direction: 'down' | 'up'): SearchSnapshot {
      if (hits.length === 0) return snapshot();
      if (direction === 'down') {
        activeIndex = (activeIndex + 1) % hits.length;
      } else {
        activeIndex = (activeIndex - 1 + hits.length) % hits.length;
      }
      emit();
      return snapshot();
    },

    getActiveHit(): SearchHit | null {
      if (activeIndex < 0 || activeIndex >= hits.length) return null;
      return hits[activeIndex] ?? null;
    },

    reset(): SearchSnapshot {
      requestSeq++;
      query = '';
      state = 'idle';
      hits = [];
      activeIndex = -1;
      emit();
      return snapshot();
    },
  };
}
