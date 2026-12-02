import { Moon, Sun } from 'lucide-react'
import { readPreference, storePreference, themeChangeEvent, themeKey } from './preferences'
import type { Language, Theme } from './preferences'

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  window.dispatchEvent(new Event(themeChangeEvent))
}

export function initTheme() {
  let theme: Theme = 'dark'
  try { theme = readPreference(window.localStorage, themeKey, ['dark', 'light'], theme) } catch { /* Storage may be disabled. */ }
  applyTheme(theme)
}

export function ThemeToggle({ language = 'it' }: { language?: Language }) {
  const label = language === 'en' ? 'Toggle light or dark theme' : 'Alterna tema chiaro e scuro'
  function toggle() {
    const theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
    applyTheme(theme)
    storePreference(themeKey, theme)
  }
  return <button type="button" className="icon-button theme-toggle" aria-label={label} title={label} onClick={toggle}>
    <Sun className="theme-sun" size={18}/><Moon className="theme-moon" size={18}/>
  </button>
}
