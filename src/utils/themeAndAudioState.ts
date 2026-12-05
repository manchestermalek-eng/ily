export type ThemeMode = 'day' | 'night';

export const THEME_STORAGE_KEY = 'bespoke_theme_mode_v1';
export const VOLUME_STORAGE_KEY = 'bespoke_ambient_volume_v1';
export const DEFAULT_AMBIENT_VOLUME = 0.45;

export function parseThemeMode(raw: string | null | undefined): ThemeMode {
  return raw === 'night' ? 'night' : 'day';
}

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) {
    return DEFAULT_AMBIENT_VOLUME;
  }
  return Math.min(1, Math.max(0, Math.round(value * 100) / 100));
}

export function parseStoredVolume(raw: string | null | undefined): number {
  if (!raw) {
    return DEFAULT_AMBIENT_VOLUME;
  }
  const num = Number(raw);
  return clampVolume(num);
}

export function loadThemeMode(): ThemeMode {
  try {
    return parseThemeMode(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'day';
  }
}

export function saveThemeMode(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export function loadAmbientVolume(): number {
  try {
    return parseStoredVolume(window.localStorage.getItem(VOLUME_STORAGE_KEY));
  } catch {
    return DEFAULT_AMBIENT_VOLUME;
  }
}

export function saveAmbientVolume(volume: number): void {
  try {
    window.localStorage.setItem(VOLUME_STORAGE_KEY, String(clampVolume(volume)));
  } catch {
    // Ignore storage errors
  }
}
