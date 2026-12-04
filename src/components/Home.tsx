import { demoInput } from '../simulation/model'
import { planRun, minutes, euros, referencePlanLabel } from '../simulation/engine'
import { AuroraImage } from './AuroraImage'
import { Activity, BookOpen, CirclePlay, GitBranch, Workflow } from 'lucide-react'
import { SiteHeader } from './SiteHeader'
import { SiteFooter } from './SiteFooter'
import './home.css'
import { useLanguage } from './LanguageProvider'
import { interfaceEnglish } from './interfaceEnglish'
import { homeEnglish } from './homeEnglish'

const process = [
  { icon: Activity, title: 'Scegli un guasto', text: 'Prova cosa succede quando la rete o un servizio della fabbrica smette di funzionare.' },
  { icon: GitBranch, title: 'Guarda cosa si ferma', text: 'La mappa mostra quali linee si fermano e quali continuano a produrre.' },
  { icon: Workflow, title: 'Confronta le ripartenze', text: 'Scopri quando torna a produrre la prima linea e quanto vale la produzione mancata.' },
]
const demo = planRun(demoInput('datacenter'))

export function Home() {
  const { language } = useLanguage()
  const translate = (text: string) => language === 'en' ? interfaceEnglish(homeEnglish(text)) : text
  return <div className="site restart-home" lang={language}>
    <a className="skip" href="#contenuto">{translate('Vai al contenuto')}</a>
    <SiteHeader/>
    <main id="contenuto" className="page-enter">
      <section className="hero">
        <div className="site-width hero-inner">
          <div className="hero-copy">
            <h1>{translate('Decidi cosa far ripartire')}<br className="home-desktop-break"/> <em>{translate('per primo.')}</em></h1>
            <p>{translate('Simula un guasto industriale e confronta i piani di ripartenza prima di impegnare le squadre sul campo.')}</p>
            <p className="demo-subtitle">{translate('Demo Cartiera Aurora')}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#/simulatore"><CirclePlay size={18}/> {translate('Prova il simulatore')}</a>
              <a className="text-link" href="#prodotto">{translate('Scopri come funziona')}</a>
            </div>
            {language === 'en' && <p className="home-language-note">PDF reports are generated in Italian.</p>}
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
      <section id="cartiera" className="site-width section home-case">
        <div>
          <h2>{translate('Cartiera Aurora')}</h2>
          <p>{translate('Tre linee operative prima del guasto. Quando il data center si ferma, una linea continua a produrre. Una squadra deve decidere da dove ripartire.')}</p>
          <p>{translate('Dati sintetici. Il valore della produzione mancata è una stima del modello.')}</p>
        </div>
        <div className="home-case-results">
          <table className="metric-table">
            <thead><tr><th scope="col">{translate('Indicatore')}</th><th scope="col">{translate(referencePlanLabel)}</th><th scope="col">Restart Twin</th></tr></thead>
            <tbody>
              <tr><th scope="row">{translate('Prima ripartenza')}</th><td>{minutes(demo.traditional.restart)}</td><td>{minutes(demo.economic.restart)}</td></tr>
              <tr><th scope="row">{translate('Ripristino completo')}</th><td>{minutes(demo.traditional.full)}</td><td>{minutes(demo.economic.full)}</td></tr>
              <tr><th scope="row">{translate('Produzione mancata stimata')}</th><td>{euros(demo.traditional.loss)}</td><td>{euros(demo.economic.loss)}</td></tr>
            </tbody>
          </table>
          <p>{translate('Il ripristino completo dura uguale. Anticipare la prima linea riduce la produzione mancata.')}</p>
        </div>
      </section>
      <section id="tecnologia" className="home-context">
        <div className="site-width home-context-inner">
          <div><h2>{translate('Come entra in gioco il modello')}</h2><p>{translate('Restart Twin usa una fabbrica virtuale per rappresentare le dipendenze: per ripartire, ogni linea deve riavviare l’impianto e avere a disposizione i servizi che le servono. Cambiando l’ordine degli interventi può cambiare anche la produzione nelle ore successive.')}</p></div>
          <a className="button button-outline" href="#/academy/digital-twin"><BookOpen size={17}/> {translate('Scopri il modello nell’Academy')}</a>
        </div>
      </section>
      <section id="team" className="site-width section team-section">
        <h2>{translate('Il progetto per l’Innovation Week')}</h2><p>{translate('Il team Restart Twin ha sviluppato il progetto per presentarlo a WeAreProject. La demo si svolge nella Cartiera Aurora e usa dati di esempio.')}</p>
        <div className="hero-actions"><a className="button button-primary" href="#/simulatore/tutorial">{translate('Prova la demo guidata')}</a></div>
      </section>
    </main>
    <SiteFooter language={language}><a className="text-link" href="#/presentazione">{translate('Presentazione Innovation Week')}</a></SiteFooter>
  </div>
}
