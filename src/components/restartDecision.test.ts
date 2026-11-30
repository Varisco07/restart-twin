import { describe, expect, it } from 'vitest'
import { planRun } from '../simulation/engine'
import { demoInput } from '../simulation/model'
import { restartDecision } from './restartDecision'

describe('Decisione sulla prima ripartenza', () => {
  it('riconosce la sequenza utile nella demo Data center indisponibile', () => {
    const input = demoInput('datacenter')
    const { traditional, economic } = planRun(input)
    const result = restartDecision(traditional, economic, input.factory)
    expect(result.firstChange).toBe(240)
    expect(traditional.full).toBe(405)
    expect(economic.full).toBe(405)
    expect(traditional.loss - economic.loss).toBeCloseTo(38986.67)
    expect(result.referenceFirst.map(step => step.id)).toEqual(['line-a'])
    expect(result.candidate).toMatchObject({ id: 'line-b', start: 115, end: 140 })
    expect(result.previous?.end).toBe(405)
    expect(result.selectedPrerequisites.map(step => step.id)).toEqual(['storage'])
    expect(result.displaced?.id).toBe('servers')
  })

  it('distingue equivalenza, ripartenza più tarda e assenza di fermo produttivo', () => {
    const input = demoInput('datacenter')
    const { traditional, economic } = planRun(input)
    expect(restartDecision(economic, economic, input.factory)).toMatchObject({ firstChange: 0, productionChange: 0 })
    expect(restartDecision(economic, traditional, input.factory)).toMatchObject({ firstChange: -240 })
    const backup = demoInput('backup')
    const plans = planRun(backup)
    expect(restartDecision(plans.traditional, plans.economic, backup.factory)).toMatchObject({ referenceFirst: [], selectedFirst: [], candidate: undefined })
  })
})
