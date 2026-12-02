import { SiteHeader } from '../components/SiteHeader'
import { SiteFooter } from '../components/SiteFooter'
import type { ReactNode } from 'react'
import '../components/simulator.css'
import './workspace.css'

export function Workspace({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const page = location.hash.split('/')[1]
  return <div className="site workspace page-enter">
    <SiteHeader page={page}/>
    <main className="site-width workspace-main">
      <header className="workspace-title"><h1>{title}</h1><p>{subtitle}</p></header>
      {children}
    </main>
    <SiteFooter/>
  </div>
}
