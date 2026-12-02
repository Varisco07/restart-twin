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

const schemaVersion = 1
export const maxBackupBytes = 2_000_000

function checkItems<T extends { id: string }>(values: unknown, isValid: (item: unknown) => item is T) {
  if (!Array.isArray(values)) return { items: [], invalid: true }
  const seen = new Set<string>()
  const items = values.filter((item): item is T => {
    if (!isValid(item) || seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
  return { items, invalid: items.length !== values.length }
}

function readValue(key: string, storage?: Storage): unknown {
  return JSON.parse((storage ?? localStorage).getItem(key) ?? '[]')
}

export function isGoal(value: unknown): value is Goal {
  return typeof value === 'string' && Object.hasOwn(goals, value)
}

function isSavedRun(item: unknown): item is SavedRun {
  return isRecord(item) && isRecordId(item.id) && typeof item.savedAt === 'string' && item.savedAt.length <= 40 &&
    Number.isFinite(Date.parse(item.savedAt)) && isGoal(item.goal) && !validateRun(item.input)
}

export function readFactories(storage?: Storage) {
  try {
    return checkItems(readValue(factoryKey, storage), (item): item is Factory => !validateFactory(item))
  } catch {
    return { items: [], invalid: true }
  }
}

export function readRuns(storage?: Storage) {
  try {
    const data = readValue(runsKey, storage)
    const values = isRecord(data) && data.schemaVersion === schemaVersion ? data.runs : data
    return checkItems(values, isSavedRun)
  } catch {
    return { items: [], invalid: true }
  }
}

export function exportHistory(storage?: Storage) {
  return JSON.stringify({ schemaVersion, runs: readRuns(storage).items }, null, 2)
}

export function importHistory(contents: string, storage?: Storage) {
  try {
    if (new TextEncoder().encode(contents).length > maxBackupBytes) return { error: 'Il file supera il limite di 2 MB.' }
    const data: unknown = JSON.parse(contents)
    if (!isRecord(data) || data.schemaVersion !== schemaVersion) return { error: 'Versione del backup non supportata.' }
    const { items, invalid } = checkItems(data.runs, isSavedRun)
    if (invalid) return { error: 'Il backup contiene simulazioni non valide o duplicate.' }
    const existing = getRuns(storage)
    const ids = new Set(existing.map(run => run.id))
    const added = items.filter(run => !ids.has(run.id))
    if (added.length && !writeRuns([...added, ...existing], storage)) return { error: 'Il browser non ha consentito il salvataggio.' }
    return { added: added.length }
  } catch {
    return { error: 'Il file non è un backup JSON leggibile.' }
  }
}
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

function writeRuns(runs: SavedRun[], storage?: Storage) {
  try {
    const current = readValue(runsKey, storage)
    if (isRecord(current) && Object.hasOwn(current, 'schemaVersion') && current.schemaVersion !== schemaVersion) return false
  } catch {
    // Malformed data can be replaced when a new run is explicitly saved.
  }
  return write(runsKey, { schemaVersion, runs }, storage)
}

export function saveFactory(factory: Factory, storage?: Storage) {
  return !validateFactory(factory) && write(factoryKey, [factory, ...getFactories(storage).filter(item => item.id !== factory.id)], storage)
}

export function saveRun(input: RunInput, goal: Goal, id?: string, storage?: Storage): SavedRun | undefined {
  if ((id !== undefined && !isRecordId(id)) || !isGoal(goal) || validateRun(input)) return undefined
  const item = { id: id ?? recordId(), input, goal, savedAt: new Date().toISOString() }
  return writeRuns([item, ...getRuns(storage).filter(run => run.id !== item.id)], storage) ? item : undefined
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
  return writeRuns([item, ...runs], storage) ? 'saved' : 'failed'
}

export function removeRun(id: string, storage?: Storage) {
  return writeRuns(getRuns(storage).filter(run => run.id !== id), storage)
}
