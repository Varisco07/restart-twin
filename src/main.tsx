import { StrictMode, lazy, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import './themes.css'
import { initTheme } from './components/ThemeToggle'
import { Home } from './components/Home'

const Simulator = lazy(() => import('./components/Simulator'))
const Academy = lazy(() => import('./learning/Academy'))

const Builder = lazy(() => import('./workspace/Builder'))
const Challenge = lazy(() => import('./workspace/Challenge'))
const History = lazy(() => import('./workspace/History'))
const Presentation = lazy(() => import('./workspace/Presentation'))
const Credits = lazy(() => import('./components/Credits'))

function App() {
  const [hash, setHash] = useState(location.hash)
  const [, route, detail] = hash.split('/')
  const page = ['simulatore', 'academy', 'builder', 'challenge', 'storico', 'presentazione', 'crediti'].includes(route) ? route : 'home'

  useEffect(() => {
    const navigate = () => setHash(location.hash)
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useEffect(() => {
    if (page === 'home' && hash.length > 1 && !hash.startsWith('#/')) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    } else if (page !== 'academy' || !detail) {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [page, hash, detail])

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

initTheme()
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
