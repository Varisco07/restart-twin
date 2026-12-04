import { interfaceEnglish } from './interfaceEnglish'
import { Menu } from 'lucide-react'
import { useState } from 'react'
import { Brand } from './Brand'
import { LanguageMenu } from './LanguageMenu'
import { ThemeToggle } from './ThemeToggle'
import { homeEnglish } from './homeEnglish'
import { useLanguage } from './LanguageProvider'

const links = [
  { href: '#prodotto', label: 'Come funziona' },
  { href: '#/simulatore', label: 'Simulatore' },
  { href: '#/builder', label: 'Crea un’azienda' },
  { href: '#/storico', label: 'Storico' },
]

export function SiteHeader({ page }: { page?: string }) {
  const { language, selectLanguage } = useLanguage()
  const [menu, setMenu] = useState(false)
  const translate = language === 'en' ? (label: string) => interfaceEnglish(homeEnglish(label)) : (label: string) => label

  return <header className="site-header" lang={language}>
    <div className="site-width nav-wrap">
      <Brand/>
      <nav aria-label={translate('Navigazione principale')} className={menu ? 'site-nav is-open' : 'site-nav'} id="site-navigation">
        {links.map(({ href, label }) => <a key={href} href={href} aria-current={page && href === `#/${page}` ? 'page' : undefined} onClick={() => setMenu(false)}>{translate(label)}</a>)}
        <details className="nav-resources">
          <summary>{translate('Risorse')}</summary>
          <div className="nav-resource-links">
            <a href="#/academy" onClick={event => { event.currentTarget.closest('details')?.removeAttribute('open'); setMenu(false) }}>Academy</a>
            <a href="#/challenge" onClick={event => { event.currentTarget.closest('details')?.removeAttribute('open'); setMenu(false) }}>Challenge</a>
            <a href="#/crediti" onClick={event => { event.currentTarget.closest('details')?.removeAttribute('open'); setMenu(false) }}>{translate('Crediti e licenze')}</a>
          </div>
        </details>
      </nav>
      <div className="nav-actions">
        <LanguageMenu language={language} onChange={selectLanguage}/>
        <button type="button" className="icon-button menu-button" aria-expanded={menu} aria-controls="site-navigation" aria-label="Menu" onClick={() => setMenu(!menu)}><Menu size={21}/></button>
        <ThemeToggle language={language}/>
      </div>
    </div>
  </header>
}
