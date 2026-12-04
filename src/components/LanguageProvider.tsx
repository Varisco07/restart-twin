import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { languageKey, readPreference, storePreference } from './preferences'
import type { Language } from './preferences'
import { interfaceEnglish } from './interfaceEnglish'

const LanguageContext = createContext<{ language: Language; selectLanguage: (language: Language) => void }>({
  language: 'it',
  selectLanguage: () => undefined,
})

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try { return readPreference(window.localStorage, languageKey, ['it', 'en'], 'it') } catch { return 'it' }
  })

  useEffect(() => { document.documentElement.lang = language }, [language])

  function selectLanguage(next: Language) {
    setLanguage(next)
    storePreference(languageKey, next)
  }

  return <LanguageContext.Provider value={{ language, selectLanguage }}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  return useContext(LanguageContext)
}

export function useInterfaceLanguage() {
  const { language } = useLanguage()
  function t(text: string, values?: Record<string, string | number>) {
    const localized = language === 'en' ? interfaceEnglish(text) : text
    return values ? localized.replace(/\{(\w+)\}/g, (placeholder, key: string) => String(values[key] ?? placeholder)) : localized
  }
  return { language, t }
}
