export type Language = 'it' | 'en'
export type Theme = 'dark' | 'light'

export const themeKey = 'restart-twin.theme'
export const languageKey = 'restart-twin.home-language'

export function readPreference<T extends string>(storage: Pick<Storage, 'getItem'>, key: string, values: readonly T[], fallback: T): T {
  try {
    const saved = storage.getItem(key)
    return values.find(value => value === saved) ?? fallback
  } catch {
    return fallback
  }
}

export function storePreference(key: string, value: string) {
  try { window.localStorage.setItem(key, value) } catch { /* The current session still keeps the choice. */ }
}

export const themeChangeEvent = 'restart-twin:theme-change'
