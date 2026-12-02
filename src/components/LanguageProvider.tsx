import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { languageKey, readPreference, storePreference } from './preferences'
import type { Language } from './preferences'

const LanguageContext = createContext<{ language: Language; selectLanguage: (language: Language) => void }>({
  language: 'it',
  selectLanguage: () => undefined,
})

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try { return readPreference(window.localStorage, languageKey, ['it', 'en'], 'it') } catch { return 'it' }
  })

  function selectLanguage(next: Language) {
    setLanguage(next)
    storePreference(languageKey, next)
  }

  return <LanguageContext.Provider value={{ language, selectLanguage }}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  return useContext(LanguageContext)
}
