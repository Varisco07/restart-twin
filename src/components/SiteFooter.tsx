import type { ReactNode } from 'react'


export function SiteFooter({ children, language = 'it' }: { children?: ReactNode; language?: 'it' | 'en' }) {
  return <footer className="site-footer" lang={language}><div className="site-width credits-footer">
    <span>© 2026 Team Restart Twin</span>
    <div>{children}<a className="text-link" href="#/crediti">{language === 'en' ? 'Credits and licenses' : 'Crediti e licenze'}</a></div>
  </div></footer>
}
