import { useLanguage } from '../components/LanguageProvider'
import { interfaceEnglish } from '../components/interfaceEnglish'
import { useState } from 'react'
import { Link2 } from 'lucide-react'
import type { RunInput } from '../simulation/model'
import type { Goal } from '../simulation/engine'
import { shareFragment } from './share'

export function ShareRun({ input, goal }: { input: RunInput; goal: Goal }) {
  const { language } = useLanguage()
  const t = language === 'en' ? interfaceEnglish : (text: string) => text
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const url = open ? new URL(shareFragment(input, goal), location.href).href : ''

  return <div className="report-action">
    <button className="button button-outline" aria-expanded={open} onClick={() => { setOpen(!open); setNotice('') }}>
      <Link2 size={16}/> Condividi scenario
    </button>
    {open && <div>
      <label>{t('Link con parametri e nomi del caso')}<input readOnly value={url} onFocus={event => event.currentTarget.select()}/></label>
      <button className="text-link" onClick={async () => {
        try {
          await navigator.clipboard.writeText(url)
          setNotice(t('Link copiato.'))
        } catch {
          setNotice(t('Seleziona e copia il link dal campo.'))
        }
      }}>{t('Copia link')}</button>
    </div>}
    {notice && <small role="status">{notice}</small>}
  </div>
}
