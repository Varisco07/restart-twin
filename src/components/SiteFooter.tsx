import type { ReactNode } from 'react'


export function SiteFooter({ children }: { children?: ReactNode }) {
  return <footer className="site-footer"><div className="site-width credits-footer">
    <span>© 2026 Team Restart Twin</span>
    <div>{children}<a className="text-link" href="#/crediti">Crediti e licenze</a></div>
  </div></footer>
}
