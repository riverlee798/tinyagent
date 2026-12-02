export type Locale = 'en' | 'zh'

export const LOCALE_STORAGE_KEY = 'tinyagent-locale'

export function detectBrowserLocale(): Locale {
  if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')) {
    return 'zh'
  }
  return 'en'
}

export function readStoredLocale(): Locale | null {
  try {
    const raw = localStorage.getItem(LOCALE_STORAGE_KEY)
    if (raw === 'en' || raw === 'zh') return raw
  } catch {
    /* private mode / blocked storage */
  }
  return null
}

export function getInitialLocale(): Locale {
  return readStoredLocale() ?? detectBrowserLocale()
}

export function persistLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    /* ignore */
  }
}

export function localeToggleLabel(locale: Locale): string {
  return locale === 'en' ? '中文' : 'EN'
}