import type { Goal } from '../simulation/engine'
import { validateFactory, validateRun } from '../simulation/model'
import type { Factory, RunInput } from '../simulation/model'

export type SavedRun = { id: string; savedAt: string; input: RunInput; goal: Goal }
export function recordId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
}

const factoryKey = 'restart-twin.factories.v1'
const runsKey = 'restart-twin.runs.v1'

function read<T>(key: string, isValid: (item: T) => boolean, storage?: Storage) {
  try {
    const values: unknown = JSON.parse((storage ?? localStorage).getItem(key) ?? '[]')
    if (!Array.isArray(values)) return []
    return values.filter(item => {
      try { return isValid(item) }
      catch { return false }
    }) as T[]
  } catch {
    return []
  }
}

export const getFactories = (storage?: Storage) => read<Factory>(factoryKey, item => typeof item.id === 'string' && !validateFactory(item), storage)
export const getRuns = (storage?: Storage) => read<SavedRun>(runsKey, item => typeof item.id === 'string' && !Number.isNaN(Date.parse(item.savedAt)) &&
  ['economic', 'quick', 'balanced'].includes(item.goal) && !validateRun(item.input), storage)

function write(key: string, value: unknown, storage?: Storage) {
  try {
    const destination = storage ?? localStorage
    destination.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function saveFactory(factory: Factory, storage?: Storage) {
  return !validateFactory(factory) && write(factoryKey, [factory, ...getFactories(storage).filter(item => item.id !== factory.id)], storage)
}

export function saveRun(input: RunInput, goal: Goal, id?: string, storage?: Storage): SavedRun | undefined {
  if (validateRun(input)) return undefined
  const item = { id: id ?? recordId(), input, goal, savedAt: new Date().toISOString() }
  return write(runsKey, [item, ...getRuns(storage).filter(run => run.id !== item.id)], storage) ? item : undefined
}

export function saveDemoResult(input: RunInput, goal: Goal, storage?: Storage): 'saved' | 'existing' | 'failed' {
  if (input.factory.id !== 'aurora' || !input.demoScenario || validateRun(input)) return 'failed'
  const runs = getRuns(storage)
  const exists = runs.some(run => run.input.factory.id === 'aurora' &&
    run.input.demoScenario === input.demoScenario && run.goal === goal &&
    run.input.durationPercent === input.durationPercent &&
    run.input.factory.teams === input.factory.teams &&
    run.input.factory.euroPerUnit === input.factory.euroPerUnit &&
    input.factory.assets.every(asset => run.input.factory.assets.some(previous => previous.id === asset.id && previous.priority === asset.priority)))
  if (exists) return 'existing'
  const item = { id: recordId(), input, goal, savedAt: new Date().toISOString() }
  return write(runsKey, [item, ...runs], storage) ? 'saved' : 'failed'
}

export function removeRun(id: string, storage?: Storage) {
  return write(runsKey, getRuns(storage).filter(run => run.id !== id), storage)
}
