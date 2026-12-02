import { AuroraImage } from './AuroraImage'
import { Activity, BookOpen, CirclePlay, GitBranch, Menu, Workflow } from 'lucide-react'
import { useState } from 'react'
import { Brand } from './Brand'
import { SiteFooter } from './SiteFooter'
import './home.css'
import { ThemeToggle } from './ThemeToggle'
import { languageKey, readPreference, storePreference } from './preferences'
import type { Language } from './preferences'
import { homeEnglish } from './homeEnglish'

const process = [
  { icon: Activity, title: 'Scegli un guasto', text: 'Prova cosa succede quando la rete o un servizio della fabbrica smette di funzionare.' },
  { icon: GitBranch, title: 'Guarda cosa si ferma', text: 'La mappa mostra quali linee si fermano e quali continuano a produrre.' },
  { icon: Workflow, title: 'Confronta le ripartenze', text: 'Scopri quando torna a produrre la prima linea e quanto vale la produzione mancata.' },
]
export function Home() {
  const [language, setLanguage] = useState<Language>(() => {
    try { return readPreference(window.localStorage, languageKey, ['it', 'en'], 'it') } catch { return 'it' }
  })
  const translate = (text: string) => language === 'en' ? homeEnglish(text) : text
  const [menu, setMenu] = useState(false)
  return <div className="site restart-home page-enter" lang={language}>
    <a className="skip" href="#contenuto">{translate('Vai al contenuto')}</a>
    <header className="site-header">
      <div className="site-width nav-wrap">
        <Brand/>
        <nav aria-label={translate('Navigazione principale')} className={menu ? 'site-nav is-open' : 'site-nav'} id="site-navigation">
          <a href="#prodotto" onClick={() => setMenu(false)}>{translate('Come funziona')}</a>
          <a href="#/builder" onClick={() => setMenu(false)}>{translate('Crea un’azienda')}</a>
          <a href="#/academy" onClick={() => setMenu(false)}>Academy</a>
          <a href="#/storico" onClick={() => setMenu(false)}>{translate('Storico')}</a>
        </nav>
        <div className="nav-actions preferences">
          <ThemeToggle language={language}/>
          <div className="home-language" role="group" aria-label={language === 'en' ? 'Home language' : 'Lingua della home'}>
            {(['it', 'en'] as const).map(option => <button key={option} type="button" lang={option} aria-label={option === 'it' ? 'Italiano' : 'English'} aria-pressed={language === option} onClick={() => {
              setLanguage(option)
              storePreference(languageKey, option)
            }}>{option.toUpperCase()}</button>)}
          </div>
          <button className="icon-button menu-button" aria-expanded={menu} aria-controls="site-navigation" aria-label="Menu" onClick={() => setMenu(!menu)}><Menu size={21}/></button>
        </div>
      </div>
    </header>
    <main id="contenuto">
      <section className="hero">
        <div className="site-width hero-inner">
          <div className="hero-copy">
            <h1>{translate('Simula un guasto')}<br className="home-desktop-break"/> <em>{translate('in fabbrica.')}</em></h1>
            <p>{translate('Confronta due modi di ripartire e scopri quale linea conviene riavviare per prima.')}</p>
            <p className="demo-subtitle">{translate('Demo Cartiera Aurora')}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#/simulatore/tutorial"><CirclePlay size={18}/> {translate('Prova la demo guidata')}</a>
              <a className="text-link" href="#/simulatore">{translate('Apri il simulatore')}</a>
            </div>
            {language === 'en' && <p className="home-language-note">The simulator and Academy are available in Italian.</p>}
          </div>
          <figure className="hero-visual">
            <div className="hero-grid" aria-hidden="true"/>
            <AuroraImage className="factory-hero" alt={translate('Veduta della Cartiera Aurora con tre linee di lavorazione')}/>
            <figcaption>{translate('Fabbrica virtuale')}</figcaption>
          </figure>
        </div>
      </section>
      <section id="prodotto" className="site-width section home-process">
        <h2>{translate('Dal guasto alla ripartenza')}</h2>
        <ol>{process.map(({ icon: Icon, title, text }) => <li key={title}><Icon size={24}/><h3>{translate(title)}</h3><p>{translate(text)}</p></li>)}</ol>
      </section>
      <section id="tecnologia" className="home-context">
        <div className="site-width home-context-inner">
          <div><h2>{translate('Come entra in gioco il modello')}</h2><p>{translate('Restart Twin usa una fabbrica virtuale per rappresentare le dipendenze: per ripartire, ogni linea deve riavviare l’impianto e avere a disposizione i servizi che le servono. Cambiando l’ordine degli interventi può cambiare anche la produzione nelle ore successive.')}</p></div>
          <a className="button button-outline" href="#/academy/digital-twin"><BookOpen size={17}/> {translate('Scopri il modello nell’Academy')}</a>
        </div>
      </section>
      <section id="team" className="site-width section team-section">
        <h2>{translate('Il progetto per l’Innovation Week')}</h2><p>{translate('Il team Restart Twin ha sviluppato il progetto per presentarlo a WeAreProject. La demo si svolge nella Cartiera Aurora e usa dati di esempio.')}</p>
      </section>
    </main>
    <SiteFooter language={language}><a className="text-link" href="#/presentazione">{translate('Presentazione Innovation Week')}</a></SiteFooter>
  </div>
}
