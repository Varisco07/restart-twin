import { ThemeToggle } from '../components/ThemeToggle'
import { Brand } from '../components/Brand'
import { SiteFooter } from '../components/SiteFooter'
import type { ReactNode } from 'react'
import '../components/simulator.css'
import './workspace.css'

export function Workspace({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const page = location.hash.split('/')[1]
  return <div className="site workspace page-enter">
    <header className="site-header"><div className="site-width workspace-nav">
      <Brand/>
      <ThemeToggle/>
      <nav aria-label="Strumenti Restart Twin">
        <a href="#/simulatore" aria-current={page === 'simulatore' ? 'page' : undefined}>Simula</a>
        <a href="#/builder" aria-current={page === 'builder' ? 'page' : undefined}>Crea</a>
        <a href="#/academy" aria-current={page === 'academy' ? 'page' : undefined}>Impara</a>
        <a href="#/storico" aria-current={page === 'storico' ? 'page' : undefined}>Risultati</a>
      </nav>
    </div></header>
    <main className="site-width workspace-main">
      <header className="workspace-title"><h1>{title}</h1><p>{subtitle}</p></header>
      {children}
    </main>
    <SiteFooter/>
  </div>
}
