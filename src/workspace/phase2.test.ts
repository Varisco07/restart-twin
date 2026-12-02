import { describe, expect, it } from 'vitest'
import { defaults } from '../simulation/data'
import { assetStatus, evaluateSelection, outcome, planRun, readyTasks } from '../simulation/engine'
import { demoInput, validateFactory, validateRun } from '../simulation/model'
import { makeReport } from './report'
import { exportHistory, importHistory, getFactories, getRuns, readFactories, readRuns, removeRun, saveDemoResult, saveFactory, saveRun } from './storage'
import { factoryFrom, newAsset, templates } from './templates'
import { readSharedRun, shareFragment } from './share'

function storageFixture(): Storage {
  const values = new Map<string, string>()
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value) },
    clear: () => values.clear(),
    removeItem: key => { values.delete(key) },
    key: index => [...values.keys()][index] ?? null,
    get length() { return values.size },
  }
}

describe('Strategie', () => {
  it('riproduce la perdita più alta del criterio precedente e offre un obiettivo economico', () => {
    const input = demoInput('network', { ...defaults, teams: 2, priorities: { 'line-a': 1, 'line-b': 1, 'line-c': 3 } })
    const plans = planRun(input)
    expect(plans.traditional.loss).toBeCloseTo(31620)
    expect(plans.optimized.loss).toBeCloseTo(33603.33)
    expect(plans.economic.loss).toBeLessThanOrEqual(plans.traditional.loss)
    expect(outcome(plans.traditional, plans.optimized, 'balanced').financial).toContain('Priorità ai servizi» è più conveniente')
  })

  it('mantiene i risultati della demo principale e confronta ogni obiettivo col piano tradizionale', () => {
    const input = demoInput('datacenter')
    const plans = planRun(input)
    expect(plans.economic.restart).toBe(140)
    expect(plans.economic.full).toBe(405)
    expect(plans.economic.loss).toBeCloseTo(49413.33)
    expect(plans.quick.restart).toBeLessThanOrEqual(plans.economic.restart)
  })

  it('distingue prima ripartenza e valore quando gli obiettivi divergono', () => {
    const input = {
      factory: { id: 'test', name: 'Lab', unit: 'pezzi', euroPerUnit: 100, teams: 1, assets: [
        { ...newAsset('line', 'Linea critica', 'a'), duration: 35, rate: 100, priority: 3 as const },
        { ...newAsset('line', 'Linea veloce', 'b'), duration: 15, rate: 2 },
      ] },
      event: { name: 'Fermo linee', description: 'Esempio', failed: ['a', 'b'] }, durationPercent: 100,
    }
    const plans = planRun(input)
    expect(plans.quick.restart).toBeLessThan(plans.economic.restart)
    expect(plans.quick.loss).toBeGreaterThan(plans.economic.loss)
    expect(outcome(plans.traditional, plans.quick, 'quick').timing).toContain('prima')
    expect(outcome(plans.traditional, plans.quick, 'quick').financial).toContain('più conveniente')
  })
})

describe('Fabbrica e Challenge', () => {
  it('propaga il fermo attraverso un servizio e un macchinario senza dare loro durate indebite', () => {
    const factory = factoryFrom(templates[1])
    const input = { factory, event: { name: 'Fermo ordini', description: 'Test', failed: ['planning'] }, durationPercent: 100 }
    const plan = planRun(input).economic
    expect(plan.steps.find(step => step.id === 'assembly')?.dependencies).toEqual(['planning'])
    expect(plan.steps.find(step => step.id === 'press')).toBeUndefined()
    expect(assetStatus(plan, 'press', 0, factory.assets)).toBe('offline')
    expect(assetStatus(plan, 'press', 55, factory.assets)).toBe('online')
    expect(assetStatus(plan, 'assembly', plan.full, factory.assets)).toBe('online')
  })

  it('rifiuta cicli, valori impossibili e riferimenti mancanti', () => {
    const factory = factoryFrom(templates[1])
    const [first] = factory.assets
    expect(validateFactory(factory)).toBeUndefined()
    expect(validateFactory({ ...factory, teams: 0 })).toMatch(/squadre/)
    expect(validateFactory({ ...factory, teams: 4 })).toMatch(/squadre/)
    expect(validateFactory({ ...factory, assets: [{ ...first, duration: 721 }, ...factory.assets.slice(1)] })).toMatch(/durate intere/)
    expect(validateFactory({ ...factory, assets: [{ ...first, dependencies: ['assembly'] }, ...factory.assets.slice(1)] })).toMatch(/ciclo/)
    expect(validateFactory({ ...factory, assets: [{ ...first, dependencies: ['inesistente'] }, ...factory.assets.slice(1)] })).toMatch(/dipendenze/)
    expect(validateRun({ factory, event: { name: 'Evento', description: '', failed: [] }, durationPercent: 100 })).toMatch(/Scegli almeno/)
    expect(validateFactory({ ...factory, assets: Array.from({length: 9}, (_, index) => newAsset('line', String(index), String(index))) })).toMatch(/8 componenti/)
  })

  it('valuta solo una sequenza completa e rispetta le dipendenze', () => {
    const input = demoInput('datacenter')
    expect(readyTasks(input, []).map(task => task.id)).toEqual(['storage', 'backup'])
    expect(evaluateSelection(input, ['line-a', 'line-b', 'backup', 'servers', 'storage'])).toBeUndefined()
    expect(evaluateSelection(input, ['storage', 'line-b', 'servers', 'line-a', 'backup'])).toEqual(planRun(input).economic)
  })
})

describe('Storico e report', () => {
  it('salva configurazioni e casi, aggiorna senza duplicare ed elimina', () => {
    const storage = storageFixture()
    const input = demoInput('datacenter')
    expect(saveFactory(input.factory, storage)).toBe(true)
    expect(getFactories(storage)).toEqual([input.factory])
    const record = saveRun(input, 'economic', undefined, storage)!
    expect(getRuns(storage)).toEqual([record])
    saveRun(input, 'quick', record.id, storage)
    expect(getRuns(storage)).toMatchObject([{ id: record.id, goal: 'quick' }])
    expect(removeRun(record.id, storage)).toBe(true)
    expect(getRuns(storage)).toEqual([])
    storage.setItem('restart-twin.runs.v1', '[null,{},{"id":"corrotto"}]')
    expect(getRuns(storage)).toEqual([])
  })

  it('produce un PDF con riepilogo, grafici e cronologia su almeno tre pagine', () => {
    const pdf = makeReport(demoInput('datacenter'), 'economic')
    expect(pdf.getNumberOfPages()).toBeGreaterThanOrEqual(3)
    expect(pdf.output().startsWith('%PDF-')).toBe(true)
    expect(pdf.output('arraybuffer').byteLength).toBeGreaterThan(3100)
  })

  it('segnala dati locali corrotti e conserva i record validi', () => {
    const storage = storageFixture()
    const input = demoInput('datacenter')
    const record = saveRun(input, 'economic', undefined, storage)!
    const factoriesKey = 'restart-twin.factories.v1'
    const runsKey = 'restart-twin.runs.v1'
    storage.setItem(factoriesKey, '{')
    expect(readFactories(storage)).toEqual({ items: [], invalid: true })
    storage.setItem(runsKey, JSON.stringify([
      record,
      { ...record, goal: 'quick' },
      { ...record, id: 'a/b' },
      { ...record, goal: 'constructor' },
      { ...record, input: { ...input, event: { ...input.event, name: null } } },
      { ...record, input: { ...input, factory: { ...input.factory, assets: [null] } } },
    ]))
    expect(readRuns(storage)).toEqual({ items: [record], invalid: true })
  })

  it('valida i testi prima di salvare o esportare e accetta caratteri letterali', () => {
    const input = demoInput('datacenter')
    const literal = { ...input, factory: { ...input.factory, name: 'Cartiera <Aurora> & Co.' } }
    expect(validateRun(literal)).toBeUndefined()
    expect(makeReport(literal, 'economic').output()).toMatch(/^%PDF-/)
    const invalid = { ...input, event: { ...input.event, description: 'x'.repeat(601) } }
    expect(validateRun(invalid)).toMatch(/descrizione/)
    expect(saveRun(invalid, 'economic', undefined, storageFixture())).toBeUndefined()
    expect(() => makeReport(invalid, 'economic')).toThrow(/descrizione/)
  })
})

it('salva solo su richiesta, riusa i risultati uguali e conserva gli scenari precedenti', () => {
  const storage = storageFixture()
  const input = demoInput('datacenter')
  planRun(input)
  expect(getRuns(storage)).toEqual([])
  expect(saveDemoResult(input, 'economic', storage)).toBe('saved')
  const original = getRuns(storage)[0]
  expect(saveDemoResult(demoInput('datacenter'), 'economic', storage)).toBe('existing')
  expect(getRuns(storage)).toEqual([original])
  const modified = demoInput('datacenter', { ...defaults, teams: 2 })
  planRun(modified)
  expect(getRuns(storage)).toEqual([original])
  expect(saveDemoResult(modified, 'economic', storage)).toBe('saved')
  expect(saveDemoResult(demoInput('backup'), 'economic', storage)).toBe('saved')
  expect(getRuns(storage)).toHaveLength(3)
  expect(getRuns(storage)[2]).toEqual(original)
})

it('riconosce un risultato Aurora salvato dalla versione precedente', () => {
  const storage = storageFixture()
  const original = saveRun(demoInput('datacenter'), 'economic', undefined, storage)
  expect(saveDemoResult(demoInput('datacenter'), 'economic', storage)).toBe('existing')
  expect(getRuns(storage)).toEqual([original])
})

it('migra lo storico precedente ed esporta e reimporta senza duplicare', () => {
  const legacy = storageFixture()
  const run = saveRun(demoInput('storage'), 'balanced', 'old-run', legacy)!
  legacy.setItem('restart-twin.runs.v1', JSON.stringify([run]))
  const backup = exportHistory(legacy)
  const destination = storageFixture()
  expect(importHistory(backup, destination)).toEqual({ added: 1 })
  expect(importHistory(backup, destination)).toEqual({ added: 0 })
  expect(readRuns(destination)).toEqual({ items: [run], invalid: false })
  expect(JSON.parse(destination.getItem('restart-twin.runs.v1')!)).toMatchObject({ schemaVersion: 1 })
  expect(importHistory('{"schemaVersion":2,"runs":[]}', destination).error).toBeDefined()
  expect(importHistory(JSON.stringify({ schemaVersion: 1, runs: [run, null] }), destination).error).toBeDefined()
  expect(getRuns(destination)).toEqual([run])
})

it('ricostruisce un link condiviso con i parametri originali e rifiuta input non validi', () => {
  const input = demoInput('combined', { ...defaults, teams: 3, priorities: { ...defaults.priorities, 'line-b': 3 } })
  const encoded = shareFragment(input, 'quick').split('/')[2]
  const restored = readSharedRun(encoded)!
  expect(restored).toMatchObject({ input: { durationPercent: input.durationPercent, event: { failed: input.event.failed }, factory: { teams: 3 } }, goal: 'quick' })
  expect(planRun(restored.input)).toEqual(planRun(input))
  expect(shareFragment(input, 'quick')).not.toContain('tonsPerOrder')
  expect(readSharedRun('%')).toBeUndefined()
  expect(readSharedRun(shareFragment({ ...input, durationPercent: 800 }, 'quick').split('/')[2])).toBeUndefined()
})
