export type Theme = 'christmas' | 'lilac' | 'nailong' | 'nailong-christmas';
export type ColorMode = 'light' | 'dark' | 'system';
export type DecorationIntensity = 'calm' | 'normal' | 'lively';
export type ThemePreference = { theme: Theme; mode: ColorMode; decorations: DecorationIntensity };
export const themeStorageKey = 'moncinox:appearance:v1';
export const defaultTheme: ThemePreference = { theme: 'christmas', mode: 'light', decorations: 'normal' };

export function parseTheme(value: unknown): ThemePreference {
  const input = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  return { theme: input.theme === 'nailong-christmas' ? 'nailong-christmas' : input.theme === 'nailong' ? 'nailong' : input.theme === 'lilac' ? 'lilac' : 'christmas',
    mode: input.mode === 'dark' || input.mode === 'system' ? input.mode : 'light',
    decorations: input.decorations === 'calm' || input.decorations === 'lively' ? input.decorations : 'normal' };
}

export function readTheme(): ThemePreference {
  try { return parseTheme(JSON.parse(window.localStorage.getItem(themeStorageKey) || 'null')); }
  catch { return { ...defaultTheme }; }
}

export function saveTheme(preference: ThemePreference): void {
  try { window.localStorage.setItem(themeStorageKey, JSON.stringify(parseTheme(preference))); }
  catch { /* The appearance still changes when persistent storage is unavailable. */ }
}

export function resolveColorMode(mode: ColorMode, systemDark: boolean): 'light' | 'dark' {
  return mode === 'system' ? systemDark ? 'dark' : 'light' : mode;
}

export function applyTheme(preference: ThemePreference, systemDark: boolean): 'light' | 'dark' {
  const mode = resolveColorMode(preference.mode, systemDark);
  document.documentElement.dataset.theme = preference.theme;
  document.documentElement.dataset.colorMode = mode;
  document.documentElement.dataset.decorations = preference.decorations;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', preference.theme.startsWith('nailong') ? mode === 'dark' ? '#292218' : '#fff7df' : mode === 'dark' ? '#20152f' : '#f5efff');
  return mode;
}

// Runs in <head> before paint, including cached offline HTML. Only validated values reach attributes.
// Keep it self-contained: no imports/closures may be referenced by the serialized function.
export function initializeTheme() {
  try {
    const input = JSON.parse(localStorage.getItem('moncinox:appearance:v1') || 'null');
    const theme = input?.theme === 'nailong-christmas' ? 'nailong-christmas' : input?.theme === 'nailong' ? 'nailong' : input?.theme === 'lilac' ? 'lilac' : 'christmas';
    const dark = input?.mode === 'dark' || (input?.mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.colorMode = dark ? 'dark' : 'light';
    document.documentElement.dataset.decorations = input?.decorations === 'calm' || input?.decorations === 'lively' ? input.decorations : 'normal';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.startsWith('nailong') ? dark ? '#292218' : '#fff7df' : dark ? '#20152f' : '#f5efff');
  } catch { /* The server defaults remain usable when storage is blocked or malformed. */ }
}

export const themeBootstrap = `(${initializeTheme.toString()})();`;
