import type { Goal } from '../simulation/engine'
import { goals } from '../simulation/engine'
import { isRecord, isRecordId, validateFactory, validateRun } from '../simulation/model'
import type { Factory, RunInput } from '../simulation/model'

export type SavedRun = { id: string; savedAt: string; input: RunInput; goal: Goal }
export function recordId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
}

const factoryKey = 'restart-twin.factories.v1'
const runsKey = 'restart-twin.runs.v1'

export const invalidStorageMessage = 'Alcuni dati locali non sono leggibili. Le configurazioni valide restano disponibili.'

function read<T extends { id: string }>(key: string, isValid: (item: unknown) => item is T, storage?: Storage) {
  try {
    const values: unknown = JSON.parse((storage ?? localStorage).getItem(key) ?? '[]')
    if (!Array.isArray(values)) return { items: [], invalid: true }
    const seen = new Set<string>()
    const items = values.filter((item): item is T => {
      if (!isValid(item) || seen.has(item.id)) return false
      seen.add(item.id)
      return true
    })
    return { items, invalid: items.length !== values.length }
  } catch {
    return { items: [], invalid: true }
  }
}

function isGoal(value: unknown): value is Goal {
  return typeof value === 'string' && Object.hasOwn(goals, value)
}

export const readFactories = (storage?: Storage) => read(factoryKey, (item): item is Factory => !validateFactory(item), storage)
export const readRuns = (storage?: Storage) => read(runsKey, (item): item is SavedRun =>
  isRecord(item) && isRecordId(item.id) && typeof item.savedAt === 'string' && item.savedAt.length <= 40 &&
  Number.isFinite(Date.parse(item.savedAt)) && isGoal(item.goal) && !validateRun(item.input), storage)
export const getFactories = (storage?: Storage) => readFactories(storage).items
export const getRuns = (storage?: Storage) => readRuns(storage).items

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
  if ((id !== undefined && !isRecordId(id)) || !isGoal(goal) || validateRun(input)) return undefined
  const item = { id: id ?? recordId(), input, goal, savedAt: new Date().toISOString() }
  return write(runsKey, [item, ...getRuns(storage).filter(run => run.id !== item.id)], storage) ? item : undefined
}

export function saveDemoResult(input: RunInput, goal: Goal, storage?: Storage): 'saved' | 'existing' | 'failed' {
  if (!isGoal(goal) || validateRun(input) || input.factory.id !== 'aurora' || !input.demoScenario) return 'failed'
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
