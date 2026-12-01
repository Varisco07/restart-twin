import type { ReactNode } from 'react'

// Inserire la dicitura approvata dal team prima di pubblicare questo rilascio.
const copyrightHolder: string | null = null

export function SiteFooter({ children }: { children?: ReactNode }) {
  return <footer className="site-footer"><div className="site-width credits-footer">
    <span>{copyrightHolder ? `© 2026 ${copyrightHolder} · Restart Twin` : 'Restart Twin'}</span>
    <div>{children}<a className="text-link" href="#/crediti">Crediti e licenze</a></div>
  </div></footer>
}
