import { Moon, Sun } from 'lucide-react'
import { selectTheme, useTheme } from './preferences'
import type { Language } from './preferences'

export function ThemeToggle({ language = 'it' }: { language?: Language }) {
  const light = useTheme() === 'light'
  const label = language === 'en' ? 'Toggle light or dark theme' : 'Alterna tema chiaro e scuro'
  function toggle() {
    const theme = light ? 'dark' : 'light'
    selectTheme(theme)
  }
  return <button type="button" className="icon-button theme-toggle" aria-label={label} aria-pressed={light} title={label} onClick={toggle}>
    <Sun className="theme-sun" size={18}/><Moon className="theme-moon" size={18}/>
  </button>
}
