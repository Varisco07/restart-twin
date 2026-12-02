import { useLanguage } from '../components/LanguageProvider'
import { interfaceEnglish } from '../components/interfaceEnglish'
import { SiteHeader } from '../components/SiteHeader'
import { SiteFooter } from '../components/SiteFooter'
import type { ReactNode } from 'react'
import '../components/simulator.css'
import './workspace.css'

export function Workspace({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const { language } = useLanguage()
  const t = language === 'en' ? interfaceEnglish : (text: string) => text
  const page = location.hash.split('/')[1]
  return <div className="site workspace">
    <SiteHeader page={page}/>
    <main className="site-width workspace-main page-enter">
      <header className="workspace-title"><h1 lang={t(title) === title ? undefined : language}>{t(title)}</h1><p lang={t(subtitle) === subtitle ? undefined : language}>{t(subtitle)}</p></header>
      {children}
    </main>
    <SiteFooter language={language}/>
  </div>
}
