import type { Locale } from '../i18n/routing';

export type ContentSection = 'docs' | 'features' | 'developers';

export interface NavEntry {
  slug: string;
  title: string;
  order: number;
  href: string;
}

export interface SidebarGroup {
  title: string;
  items: NavEntry[];
}

export interface PrevNext {
  prev: NavEntry | null;
  next: NavEntry | null;
}

export interface GroupLabels {
  docsGettingStarted: string;
  docsCoreGuides: string;
  docsSafetyHelp: string;
  featuresCore: string;
  devArchitecture: string;
  devGettingInvolved: string;
  devSpecs: string;
  devQualityRelease: string;
}

/** Deterministic sort: ascending order, tie-break by slug. */
export function sortNavEntries(entries: readonly NavEntry[]): NavEntry[] {
  return [...entries].sort((a, b) => (a.order !== b.order ? a.order - b.order : a.slug.localeCompare(b.slug)));
}

/** Group sorted entries into canonical sidebar rails; omits empty groups. */
export function buildSidebarGroups(
  section: ContentSection,
  _lang: Locale,
  entries: readonly NavEntry[],
  labels: GroupLabels
): SidebarGroup[] {
  const sorted = sortNavEntries(entries);
  const pick = (min: number, max: number) => sorted.filter((e) => e.order >= min && e.order <= max);

  let raw: SidebarGroup[];
  if (section === 'docs') {
    raw = [
      { title: labels.docsGettingStarted, items: pick(1, 49) },
      { title: labels.docsCoreGuides, items: pick(50, 109) },
      { title: labels.docsSafetyHelp, items: pick(110, 999) },
    ];
  } else if (section === 'developers') {
    raw = [
      { title: labels.devArchitecture, items: pick(1, 29) },
      { title: labels.devGettingInvolved, items: pick(30, 49) },
      { title: labels.devSpecs, items: pick(50, 79) },
      { title: labels.devQualityRelease, items: pick(80, 999) },
    ];
  } else {
    raw = [{ title: labels.featuresCore, items: sorted }];
  }

  return raw.filter((g) => g.items.length > 0);
}

/** Compute sequential prev/next neighbors for bottom pagination. */
export function computePrevNext(entries: readonly NavEntry[], currentSlug: string): PrevNext {
  const sorted = sortNavEntries(entries);
  const idx = sorted.findIndex((e) => e.slug === currentSlug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? (sorted[idx - 1] ?? null) : null,
    next: idx < sorted.length - 1 ? (sorted[idx + 1] ?? null) : null,
  };
}
