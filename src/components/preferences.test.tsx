import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Home } from './Home'
import { homeEnglish } from './homeEnglish'
import { languageKey, readPreference, themeKey } from './preferences'

describe('Preferenze della home', () => {
  it('mantiene entrambi i controlli nella navigazione pubblica', () => {
    const html = renderToStaticMarkup(createElement(Home))
    expect(html).toMatch(/<header[\s\S]*Lingua della home[\s\S]*Alterna tema chiaro e scuro[\s\S]*<\/header>/)
    expect(html).toMatch(/lang="it" aria-pressed="true"/)
    expect(html).toMatch(/lang="en" aria-pressed="false"/)
    expect(html).toContain('aria-label="Lingua della home: Italiano" aria-expanded="false"')
    expect(homeEnglish('Prova la demo guidata')).toBe('Try the guided demo')
  })

  it('legge solo preferenze valide e usa un default se il browser blocca il salvataggio', () => {
    expect(readPreference({ getItem: () => 'light' }, themeKey, ['dark', 'light'], 'dark')).toBe('light')
    expect(readPreference({ getItem: () => 'fr' }, languageKey, ['it', 'en'], 'it')).toBe('it')
    expect(readPreference({ getItem: () => { throw Error('disabled') } }, themeKey, ['dark', 'light'], 'dark')).toBe('dark')
  })
})
