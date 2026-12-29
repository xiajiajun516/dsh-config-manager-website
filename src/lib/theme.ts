export type ThemePref = 'system' | 'light' | 'dark';
export type EffectiveTheme = 'light' | 'dark';

/** Parse stored preference value safely; invalid or missing defaults to 'system'. */
export function parseThemePref(raw: unknown): ThemePref {
  if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  return 'system';
}

/** Resolve the effective visual theme from user preference and OS dark-mode flag. */
export function resolveEffectiveTheme(pref: ThemePref, prefersDark: boolean): EffectiveTheme {
  if (pref === 'system') return prefersDark ? 'dark' : 'light';
  return pref;
}
