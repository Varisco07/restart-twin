import { ChevronDown } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import type { Language } from './preferences'

const languages = [
  { code: 'it', name: 'Italiano', flag: 'it' },
  { code: 'en', name: 'English', flag: 'gb' },
] as const

function Flag({ country }: { country: typeof languages[number]['flag'] }) {
  return <svg viewBox="0 0 30 20" width="21" height="14" aria-hidden="true">
    {country === 'it' ? <>
      <path fill="#009246" d="M0 0h10v20H0z"/>
      <path fill="#fff" d="M10 0h10v20H10z"/>
      <path fill="#ce2b37" d="M20 0h10v20H20z"/>
    </> : <>
      <path fill="#173970" d="M0 0h30v20H0z"/>
      <path stroke="#fff" strokeWidth="5" d="m0 0 30 20M30 0 0 20"/>
      <path stroke="#c8102e" strokeWidth="2" d="m0 0 30 20M30 0 0 20"/>
      <path stroke="#fff" strokeWidth="7" d="M15 0v20M0 10h30"/>
      <path stroke="#c8102e" strokeWidth="4" d="M15 0v20M0 10h30"/>
    </>}
  </svg>
}

export function LanguageMenu({ language, onChange }: { language: Language; onChange: (value: Language) => void }) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const listId = useId()
  const current = languages.find(option => option.code === language)!
  const label = language === 'en' ? 'Interface language' : 'Lingua dell’interfaccia'

  return <div className="home-language" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }} onKeyDown={event => {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      trigger.current?.focus()
    }
  }}>
    <button ref={trigger} className="language-trigger" type="button" aria-labelledby={`${listId}-code ${listId}-label`} aria-expanded={open} aria-controls={listId} onClick={() => setOpen(!open)}>
      <Flag country={current.flag}/><span id={`${listId}-code`}>{current.code.toUpperCase()}</span><span id={`${listId}-label`} className="sr-only">{label}: {current.name}</span><ChevronDown size={14} aria-hidden="true"/>
    </button>
    <ul className="language-options" id={listId} hidden={!open}>
      {languages.map(option => <li key={option.code}>
        <button type="button" lang={option.code} aria-pressed={language === option.code} onClick={() => {
          onChange(option.code)
          setOpen(false)
          trigger.current?.focus()
        }}><Flag country={option.flag}/>{option.name}</button>
      </li>)}
    </ul>
  </div>
}
