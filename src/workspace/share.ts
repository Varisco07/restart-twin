import { isRecord, validateRun } from '../simulation/model'
import type { RunInput } from '../simulation/model'
import type { Goal } from '../simulation/engine'
import { isGoal } from './storage'

const maxPayloadLength = 12_000

export function shareFragment(input: RunInput, goal: Goal) {
  const { factory, event, durationPercent, demoScenario } = input
  const { id, name, unit, euroPerUnit, teams, assets } = factory
  const payload = JSON.stringify({
    version: 1,
    input: {
      factory: {
        id, name, unit, euroPerUnit, teams,
        assets: assets.map(({ id, name, kind, duration, priority, dependencies, rate, due, unitsPerOrder }) =>
          ({ id, name, kind, duration, priority, dependencies, rate, due, unitsPerOrder })),
      },
      event: { name: event.name, description: event.description, failed: event.failed },
      durationPercent,
      demoScenario,
    },
    goal,
  })
  return '#/condivisa/' + encodeURIComponent(payload)
}

export function readSharedRun(encoded?: string) {
  if (!encoded || encoded.length > maxPayloadLength * 9) return undefined
  try {
    const payload = decodeURIComponent(encoded)
    if (payload.length > maxPayloadLength) return undefined
    const data: unknown = JSON.parse(payload)
    if (!isRecord(data) || data.version !== 1 || !isGoal(data.goal) || validateRun(data.input)) return undefined
    return { input: data.input as RunInput, goal: data.goal }
  } catch {
    return undefined
  }
}
