export const LOCALES = ['zh-cn', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';
export const BASE_PATH = '/dsh-config-manager-website';

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** Prefix a site-relative path with the GitHub Pages base path cleanly. */
export function withBase(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (normalized === BASE_PATH || normalized.startsWith(`${BASE_PATH}/`)) {
    return normalized;
  }
  return `${BASE_PATH}${normalized}`;
}

/** Strip BASE_PATH prefix so route matching operates on canonical site-relative paths. */
export function stripBase(pathname: string): string {
  if (pathname === BASE_PATH || pathname === `${BASE_PATH}/`) return '/';
  if (pathname.startsWith(`${BASE_PATH}/`)) return pathname.slice(BASE_PATH.length);
  return pathname.startsWith('/') ? pathname : `/${pathname}`;
}

export function getLocaleFromPath(pathname: string): Locale {
  const rel = stripBase(pathname);
  const seg = rel.split('/').filter(Boolean)[0] ?? '';
  return isLocale(seg) ? seg : DEFAULT_LOCALE;
}

/** Swap locale segment while preserving the exact current subpage path. */
export function switchLocalePath(pathname: string, targetLocale: Locale): string {
  const rel = stripBase(pathname);
  const parts = rel.split('/').filter(Boolean);
  if (parts.length > 0 && isLocale(parts[0] ?? '')) {
    parts[0] = targetLocale;
  } else {
    parts.unshift(targetLocale);
  }
  return withBase(`/${parts.join('/')}/`);
}

/** Build the localized detail-page path for a GitHub Release tag. */
export function releaseDetailPath(lang: Locale, tag: string): string {
  return withBase(`/${lang}/changelog/${encodeURIComponent(tag)}/`);
}

/** Detect preferred locale from navigator.languages; zh* -> zh-cn, else en. */
export function detectPreferredLocale(languages: readonly string[] | undefined): Locale {
  if (!languages || languages.length === 0) return DEFAULT_LOCALE;
  for (const raw of languages) {
    const lower = raw.toLowerCase();
    if (lower === 'zh' || lower.startsWith('zh-')) return 'zh-cn';
    if (lower === 'en' || lower.startsWith('en-')) return 'en';
  }
  return DEFAULT_LOCALE;
}

/** Compute canonical and bidirectional hreflang URLs for a localized page path. */
export function getAlternateUrls(pathname: string, siteOrigin: string): {
  canonical: string;
  zhCn: string;
  en: string;
  xDefault: string;
} {
  const origin = siteOrigin.replace(/\/$/, '');
  const zhPath = switchLocalePath(pathname, 'zh-cn');
  const enPath = switchLocalePath(pathname, 'en');
  const current = getLocaleFromPath(pathname) === 'zh-cn' ? zhPath : enPath;
  return {
    canonical: `${origin}${current}`,
    zhCn: `${origin}${zhPath}`,
    en: `${origin}${enPath}`,
    xDefault: `${origin}${enPath}`,
  };
}
