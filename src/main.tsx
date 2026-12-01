import { StrictMode, lazy, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import { Home } from './components/Home'

const Simulator = lazy(() => import('./components/Simulator'))
const Academy = lazy(() => import('./learning/Academy'))

const Builder = lazy(() => import('./workspace/Builder'))
const Challenge = lazy(() => import('./workspace/Challenge'))
const History = lazy(() => import('./workspace/History'))
const Presentation = lazy(() => import('./workspace/Presentation'))
const Credits = lazy(() => import('./components/Credits'))

const titles = {
  home: 'Restart Twin — Resilienza industriale',
  simulatore: 'Control room — Restart Twin',
  academy: 'Academy — Restart Twin',
  builder: 'Factory Builder — Restart Twin',
  challenge: 'Challenge Mode — Restart Twin',
  storico: 'Storico — Restart Twin',
  presentazione: 'Presentazione — Restart Twin',
  crediti: 'Crediti e licenze — Restart Twin',
}

function pageOf(hash: string): keyof typeof titles {
  const route = hash.split('/')[1]
  return Object.hasOwn(titles, route) ? route as keyof typeof titles : 'home'
}

function App() {
  const [hash, setHash] = useState(location.hash)
  const page = pageOf(hash)
  const detail = hash.split('/')[2]

  useEffect(() => {
    const navigate = () => setHash(location.hash)
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useEffect(() => {
    document.title = titles[page]
    if (page === 'home' && hash.length > 1 && !hash.startsWith('#/')) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    } else if (page !== 'academy' || !hash.split('/')[2]) {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [page, hash])

  if (page === 'home') return <Home/>
  return <Suspense fallback={<div className="loading" role="status">Caricamento…</div>}>
    {page === 'academy' && <Academy moduleId={detail ?? ''}/>}
    {page === 'simulatore' && <Simulator guided={detail === 'tutorial'}/>}
    {page === 'builder' && <Builder key={hash} from={detail}/>}
    {page === 'challenge' && <Challenge/>}
    {page === 'storico' && <History runId={detail}/>}
    {page === 'presentazione' && <Presentation slide={detail}/>}
    {page === 'crediti' && <Credits/>}
  </Suspense>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
