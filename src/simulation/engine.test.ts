import { describe, expect, it } from 'vitest'
import { defaults, factoryRate, horizon, lines, scenarios, services } from './data'
import { rateAt, simulate, statusAt } from './engine'

describe('Cartiera Aurora', () => {
  it('calcola tempi, produzione, ritardi e perdite dai dati del data center', () => {
    const { traditional, optimized } = simulate('datacenter', defaults)
    expect(traditional).toMatchObject({ restart: 380, full: 405, output: 170, lateOrders: 18, loss: 88_400 })
    expect(optimized).toMatchObject({ restart: 140, full: 405, lateOrders: 6 })
    expect(optimized.output).toBeCloseTo(227.333)
    expect(optimized.loss).toBeCloseTo(49_413.333)
    expect(simulate('datacenter', defaults)).toEqual({ traditional, optimized })
  })

  it('mantiene la produzione nominale quando il backup è indisponibile', () => {
    const { traditional, optimized } = simulate('backup', defaults)
    expect(optimized).toEqual(traditional)
    expect(optimized).toMatchObject({ restart: 0, full: 135, output: 300, lateOrders: 0, loss: 0 })
    expect(statusAt(optimized, 'backup', 0)).toBe('offline')
    expect(statusAt(optimized, 'backup', 1)).toBe('recovery')
    expect(rateAt(optimized, 0)).toBe(factoryRate)
  })

  it('propaga il guasto di rete ai servizi dipendenti e recupera la produzione in sequenza', () => {
    const { optimized } = simulate('network', defaults)
    expect(statusAt(optimized, 'servers', 0)).toBe('offline')
    expect(statusAt(optimized, 'servers', 65)).toBe('online')
    expect(statusAt(optimized, 'line-a', 66)).toBe('recovery')
    expect(rateAt(optimized, 0)).toBe(0)
    expect(rateAt(optimized, 110)).toBe(12)
    expect(rateAt(optimized, optimized.full)).toBe(factoryRate)
  })

  it('ricalcola la priorità, le risorse, le durate e il valore per tonnellata', () => {
    const base = simulate('network', defaults).optimized
    const priorities = { ...defaults.priorities, 'line-a': 1, 'line-b': 3 } as const
    expect(simulate('network', { ...defaults, priorities }).optimized.steps[1].id).toBe('line-b')
    expect(simulate('network', { ...defaults, teams: 3 }).optimized.full).toBeLessThan(base.full)
    expect(simulate('network', { ...defaults, durationPercent: 200 }).optimized.full).toBe(2 * base.full)
    expect(simulate('network', { ...defaults, euroPerTon: 1360 }).optimized.loss).toBeCloseTo(2 * base.loss)
  })

  it.each(scenarios)('preserva vincoli e limiti per $name', ({ id }) => {
    for (const teams of [1, 2, 3]) {
      for (const durationPercent of [50, 100, 200]) {
        const plans = simulate(id, { ...defaults, teams, durationPercent })
        expect(plans.optimized.score).toBeLessThanOrEqual(plans.traditional.score)
        for (const plan of Object.values(plans)) {
          for (const step of plan.steps) {
            for (const dependency of step.dependencies) {
              const predecessor = plan.steps.find(other => other.id === dependency)!
              expect(step.start).toBeGreaterThanOrEqual(predecessor.end)
            }
            expect(step.team).toBeLessThanOrEqual(teams)
            expect(plan.steps.some(other => other !== step && other.team === step.team &&
              other.start < step.end && other.end > step.start)).toBe(false)
          }
          const nominalOutput = factoryRate * horizon / 60
          expect(plan.output).toBeGreaterThanOrEqual(0)
          expect(plan.output).toBeLessThanOrEqual(nominalOutput)
          expect(plan.loss).toBeCloseTo((nominalOutput - plan.output) * defaults.euroPerTon)
          for (const component of [...services, ...lines]) {
            expect(statusAt(plan, component.id, plan.full)).toBe('online')
          }
        }
      }
    }
  })
})
