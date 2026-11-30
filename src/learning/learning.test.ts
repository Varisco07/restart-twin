import { afterEach, describe, expect, it, vi } from 'vitest'
import { academyProgress } from './modules'
import { readProgress, saveProgress } from './progress'
import { tutorialCanAdvance } from './tutorial'

afterEach(() => vi.unstubAllGlobals())

describe('Percorso Academy', () => {
  it('conserva solo i moduli esistenti, senza duplicati', () => {
    expect(academyProgress(['preparati', null, 'scopri', 'scopri', 'obsoleto'])).toEqual(['scopri', 'preparati'])
    expect(academyProgress({ scopri: true })).toEqual([])
  })

  it('conserva i progressi e tollera lo storage non disponibile', () => {
    const cache = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (key: string) => cache.get(key) ?? null, setItem: (key: string, value: string) => cache.set(key, value) })
    saveProgress('test', ['scopri'])
    expect(readProgress('test', [], academyProgress)).toEqual(['scopri'])
    cache.set('test', 'JSON incompleto')
    expect(readProgress('test', [], academyProgress)).toEqual([])
    vi.stubGlobal('localStorage', { getItem: () => { throw Error('storage') }, setItem: () => { throw Error('storage') } })
    expect(() => saveProgress('test', true)).not.toThrow()
    expect(readProgress('test', false, value => value === true)).toBe(false)
  })
})

describe('Tutorial', () => {
  it('richiede di simulare il guasto e aprire il confronto prima di proseguire', () => {
    expect(tutorialCanAdvance(0, false, false)).toBe(true)
    expect(tutorialCanAdvance(1, false, false)).toBe(false)
    expect(tutorialCanAdvance(1, true, false)).toBe(true)
    expect(tutorialCanAdvance(2, true, false)).toBe(true)
    expect(tutorialCanAdvance(3, true, false)).toBe(false)
    expect(tutorialCanAdvance(3, true, true)).toBe(true)
    expect(tutorialCanAdvance(4, true, true)).toBe(true)
  })
})
