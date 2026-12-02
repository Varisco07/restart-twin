import { Moon, Sun } from 'lucide-react'
import { storePreference, themeChangeEvent, themeKey, useLightTheme } from './preferences'
import type { Language, Theme } from './preferences'

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (themeColor) themeColor.content = theme === 'light' ? '#f3f6fb' : '#101216'
  window.dispatchEvent(new Event(themeChangeEvent))
}

export function ThemeToggle({ language = 'it' }: { language?: Language }) {
  const light = useLightTheme()
  const label = language === 'en' ? 'Toggle light or dark theme' : 'Alterna tema chiaro e scuro'
  function toggle() {
    const theme = light ? 'dark' : 'light'
    applyTheme(theme)
    storePreference(themeKey, theme)
  }
  return <button type="button" className="icon-button theme-toggle" aria-label={label} aria-pressed={light} title={label} onClick={toggle}>
    <Sun className="theme-sun" size={18}/><Moon className="theme-moon" size={18}/>
  </button>
}
