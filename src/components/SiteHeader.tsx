import { Menu } from 'lucide-react'
import { useState } from 'react'
import { Brand } from './Brand'
import { LanguageMenu } from './LanguageMenu'
import { ThemeToggle } from './ThemeToggle'
import { homeEnglish } from './homeEnglish'
import type { Language } from './preferences'

const links = [
  { href: '#prodotto', label: 'Come funziona' },
  { href: '#/builder', label: 'Crea un’azienda' },
  { href: '#/academy', label: 'Academy' },
  { href: '#/storico', label: 'Storico' },
]

type Props = {
  page?: string
  language?: Language
  onLanguageChange?: (language: Language) => void
}

export function SiteHeader({ page, language = 'it', onLanguageChange }: Props) {
  const [menu, setMenu] = useState(false)
  const translate = language === 'en' ? homeEnglish : (label: string) => label

  return <header className="site-header">
    <div className="site-width nav-wrap">
      <Brand/>
      <nav aria-label={translate('Navigazione principale')} className={menu ? 'site-nav is-open' : 'site-nav'} id="site-navigation">
        {links.map(({ href, label }) => <a key={href} href={href} aria-current={page && href === `#/${page}` ? 'page' : undefined} onClick={() => setMenu(false)}>{translate(label)}</a>)}
      </nav>
      <div className="nav-actions">
        {onLanguageChange && <LanguageMenu language={language} onChange={onLanguageChange}/>}
        <button type="button" className="icon-button menu-button" aria-expanded={menu} aria-controls="site-navigation" aria-label="Menu" onClick={() => setMenu(!menu)}><Menu size={21}/></button>
        <ThemeToggle language={language}/>
      </div>
    </div>
  </header>
}
