import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import './themes.css'
import { Home } from './components/Home'
import { syncStoredTheme } from './components/ThemeToggle'

import Simulator from './components/Simulator'
import Academy from './learning/Academy'
import Builder from './workspace/Builder'
import Challenge from './workspace/Challenge'
import History from './workspace/History'
import Presentation from './workspace/Presentation'
import Credits from './components/Credits'
import { PageRecovery } from './components/PageRecovery'

function App() {
  const [hash, setHash] = useState(location.hash)
  const [, route, detail] = hash.split('/')
  const page = ['simulatore', 'academy', 'builder', 'challenge', 'storico', 'presentazione', 'crediti'].includes(route) ? route : 'home'

  useEffect(() => {
    const navigate = () => setHash(location.hash)
    window.addEventListener('hashchange', navigate)
    window.addEventListener('storage', syncStoredTheme)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('storage', syncStoredTheme)
    }
  }, [])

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
    case 'crediti': return <Credits/>
    default: return <Home/>
  }
}

createRoot(document.getElementById('root')!).render(<StrictMode><PageRecovery><App/></PageRecovery></StrictMode>)
