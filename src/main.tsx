import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import './themes.css'
import { trackPage } from './components/analytics'
import { LanguageProvider, useInterfaceLanguage } from './components/LanguageProvider'
import { Home } from './components/Home'

import Simulator from './components/Simulator'
import Academy from './learning/Academy'
import Builder from './workspace/Builder'
import Challenge from './workspace/Challenge'
import History from './workspace/History'
import Presentation from './workspace/Presentation'
import Credits from './components/Credits'
import { ExampleFactory } from './workspace/ExampleFactory'
import { SharedRun } from './workspace/SharedRun'
import { Workspace } from './workspace/Workspace'
import { PageRecovery } from './components/PageRecovery'

function App() {
  const { t } = useInterfaceLanguage()
  const [hash, setHash] = useState(location.hash)
  const [, route, detail] = hash.split('/')
  const page = ['simulatore', 'academy', 'builder', 'challenge', 'storico', 'presentazione', 'crediti', 'condivisa', 'officina'].includes(route) ? route : hash.startsWith('#/') && hash !== '#/' ? 'not-found' : 'home'

  useEffect(() => {
    const navigate = () => setHash(location.hash)
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useEffect(() => { trackPage(page) }, [page])

  useEffect(() => {
    if (page === 'home' && hash.length > 1 && !hash.startsWith('#/')) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    } else if (page !== 'academy' || !detail) {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [page, hash, detail])

  switch (page) {
    case 'academy': return <Academy moduleId={detail ?? ''}/>
    case 'simulatore': return <Simulator guided={detail === 'tutorial'}/>
    case 'builder': return <Builder key={hash} from={detail}/>
    case 'challenge': return <Challenge/>
    case 'storico': return <History runId={detail}/>
    case 'presentazione': return <Presentation slide={detail}/>
    case 'officina': return <ExampleFactory/>
    case 'condivisa': return <SharedRun key={hash} payload={detail}/>
    case 'not-found': return <Workspace title="Pagina non trovata" subtitle="Questo indirizzo non corrisponde a una pagina di Restart Twin.">
      <a className="text-link" href="#">{t('Torna alla Home')}</a>
    </Workspace>
    case 'crediti': return <Credits/>
    default: return <Home/>
  }
}

createRoot(document.getElementById('root')!).render(<StrictMode><PageRecovery><LanguageProvider><App/></LanguageProvider></PageRecovery></StrictMode>)
