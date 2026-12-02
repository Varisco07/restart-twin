import { describe, expect, it } from 'vitest'
import { scenarios } from '../simulation/data'
import { euros, minutes, planRun } from '../simulation/engine'
import { demoInput } from '../simulation/model'
import { comparisonSummary, restartHeadline } from './comparisonSummary'

describe('Sintesi delle ripartenze', () => {
  it('adatta il titolo ad anticipo, parità, ritardo e assenza di fermo', () => {
    const dataCenter = planRun(demoInput('datacenter'))
    const backup = planRun(demoInput('backup'))
    expect(restartHeadline(dataCenter.traditional, dataCenter.economic)).toBe('La prima linea riparte 4 ore prima')
    expect(restartHeadline(dataCenter.economic, dataCenter.economic)).toBe('La prima linea riparte allo stesso tempo')
    expect(restartHeadline(dataCenter.economic, dataCenter.traditional)).toBe('Il piano di riferimento riparte prima')
    expect(restartHeadline(backup.traditional, backup.economic)).toBe('Cosa succede alla produzione?')
  })

  it.each(scenarios)('riporta i valori dei due piani per $name', ({ id }) => {
    const { traditional, economic } = planRun(demoInput(id))
    const { restart, value } = comparisonSummary(traditional, economic)
    expect(restart.traditional).toBe(traditional.restart ? minutes(traditional.restart) : 'Nessun fermo')
    expect(restart.proposed).toBe(economic.restart ? minutes(economic.restart) : 'Nessun fermo')
    expect(value.traditional).toBe(euros(traditional.loss))
    expect(value.proposed).toBe(euros(economic.loss))
  })

  it('chiama esplicitamente la parità e segnala i compromessi in entrambe le direzioni', () => {
    const { traditional, economic } = planRun(demoInput('backup'))
    const even = comparisonSummary(traditional, economic)
    expect(even.restart.change).toContain('Nessuna linea si ferma')
    expect(even.value.trend).toBe('even')
    expect(even.value.change).toContain('Stesso valore')
    const comparison = comparisonSummary(
      { ...traditional, restart: 40, loss: 1250, full: 130, lateOrders: 1 },
      { ...economic, restart: 35, loss: 1300, full: 125, lateOrders: 2 },
    )
    expect(comparison.restart.change).toBe('5 min prima con Restart Twin.')
    expect(comparison.value.change).toBe(`${euros(50)} in più con Restart Twin.`)
    expect(comparison.otherChanges[1]).toContain('1 con «Priorità ai servizi», 2 con Restart Twin')
  })
})
