import { Activity, BookOpen, CirclePlay, GitBranch, Menu, Workflow } from 'lucide-react'
import { useState } from 'react'
import { asset, Brand } from './Brand'
import './home.css'

const process = [
  { icon: Activity, title: 'Scegli un guasto', text: 'Prova cosa succede quando la rete o un servizio della fabbrica smette di funzionare.' },
  { icon: GitBranch, title: 'Guarda cosa si ferma', text: 'La mappa mostra quali linee si fermano e quali continuano a produrre.' },
  { icon: Workflow, title: 'Confronta le ripartenze', text: 'Scopri quando torna a produrre la prima linea e quanto vale la produzione mancata.' },
]
const team = ['Nicolò Varisco', 'Alessandro Seghezzi', 'Gabriele Cattaneo', 'Mattia Riva']

export function Home() {
  const [menu, setMenu] = useState(false)
  return <div className="site restart-home page-enter">
    <a className="skip" href="#contenuto">Vai al contenuto</a>
    <header className="site-header">
      <div className="site-width nav-wrap">
        <Brand/>
        <nav aria-label="Navigazione principale" className={menu ? 'site-nav is-open' : 'site-nav'} id="site-navigation">
          <a href="#prodotto" onClick={() => setMenu(false)}>Come funziona</a>
          <a href="#/builder" onClick={() => setMenu(false)}>Crea un’azienda</a>
          <a href="#/academy" onClick={() => setMenu(false)}>Academy</a>
          <a href="#/storico" onClick={() => setMenu(false)}>Storico</a>
        </nav>
        <div className="nav-actions">
          <button className="icon-button menu-button" aria-expanded={menu} aria-controls="site-navigation" aria-label="Menu" onClick={() => setMenu(!menu)}><Menu size={21}/></button>
        </div>
      </div>
    </header>
    <main id="contenuto">
      <section className="hero">
        <div className="site-width hero-inner">
          <div className="hero-copy">
            <h1>Simula un guasto<br className="home-desktop-break"/> <em>in fabbrica.</em></h1>
            <p>Confronta due modi di ripartire e scopri quale linea conviene riavviare per prima.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#/simulatore/tutorial"><CirclePlay size={18}/> Prova la demo guidata</a>
              <a className="text-link" href="#/simulatore">Apri il simulatore</a>
            </div>
          </div>
          <figure className="hero-visual">
            <div className="hero-grid" aria-hidden="true"/>
            <img className="factory-hero" src={asset('aurora.webp')} alt="Veduta della Cartiera Aurora con tre linee di lavorazione" width="1320" height="880" fetchPriority="high"/>
            <figcaption>Cartiera Aurora <span>Fabbrica virtuale</span></figcaption>
          </figure>
        </div>
      </section>
      <section id="prodotto" className="site-width section home-process">
        <h2>Dal guasto alla ripartenza</h2>
        <ol>{process.map(({ icon: Icon, title, text }) => <li key={title}><Icon size={24}/><h3>{title}</h3><p>{text}</p></li>)}</ol>
      </section>
      <section id="tecnologia" className="home-context">
        <div className="site-width home-context-inner">
          <div><h2>Come entra in gioco il modello</h2><p>Restart Twin usa una fabbrica virtuale per rappresentare le dipendenze: per ripartire, ogni linea deve riavviare l’impianto e avere a disposizione i servizi che le servono. Cambiando l’ordine degli interventi può cambiare anche la produzione nelle ore successive.</p></div>
          <a className="button button-outline" href="#/academy/digital-twin"><BookOpen size={17}/> Scopri il modello nell’Academy</a>
        </div>
      </section>
      <section id="team" className="site-width section team-section">
        <h2>Il progetto per l’Innovation Week</h2><p>Abbiamo sviluppato Restart Twin per presentarlo a WeAreProject. La demo si svolge nella Cartiera Aurora e usa dati di esempio.</p>
        <ul className="team-list">{team.map(name => <li key={name}>{name}</li>)}</ul>
      </section>
    </main>
    <footer className="site-footer"><div className="site-width"><Brand/><a className="text-link" href="#/presentazione">Presentazione Innovation Week</a></div></footer>
  </div>
}
