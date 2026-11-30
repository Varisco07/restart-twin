export function readProgress<T>(key: string, fallback: T, parse: (value: unknown) => T): T {
  try {
    const value = localStorage.getItem(key)
    return value === null ? fallback : parse(JSON.parse(value))
  } catch {
    return fallback
  }
}

export function saveProgress<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // The current session can continue when browser storage is unavailable.
  }
}
