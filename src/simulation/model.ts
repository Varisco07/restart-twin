import { defaults, lines, scenarios, services } from './data'
import type { Parameters, Priority, ScenarioId } from './data'

export type AssetKind = 'service' | 'machine' | 'line'
export type FactoryAsset = {
  id: string
  name: string
  kind: AssetKind
  duration: number
  priority: Priority
  dependencies: string[]
  rate: number
  due: number
  unitsPerOrder: number
}
export type Factory = { id: string; name: string; unit: string; euroPerUnit: number; teams: number; assets: FactoryAsset[] }
export type EventInput = { name: string; description: string; failed: readonly string[] }
export type RunInput = { factory: Factory; event: EventInput; durationPercent: number; demoScenario?: ScenarioId }

export const maxAssets = 8
export const kindLabel: Record<AssetKind, string> = { service: 'Servizio informatico', machine: 'Macchinario', line: 'Linea produttiva' }

export function demoInput(scenarioId: ScenarioId, parameters: Parameters = defaults): RunInput {
  const scenario = scenarios.find(item => item.id === scenarioId)!
  return {
    factory: {
      id: 'aurora', name: 'Cartiera Aurora', unit: 't', euroPerUnit: parameters.euroPerTon, teams: parameters.teams,
      assets: [
        ...services.map(item => ({ ...item, kind: 'service' as const, priority: 1 as const, rate: 0, due: 0, unitsPerOrder: 1 })),
        ...lines.map(item => ({ ...item, kind: 'line' as const, priority: parameters.priorities[item.id], unitsPerOrder: item.tonsPerOrder })),
      ],
    },
    event: scenario, durationPercent: parameters.durationPercent, demoScenario: scenarioId,
  }
}

export function validateFactory(factory: Factory): string | undefined {
  const number = (value: number, min: number, max: number) => Number.isFinite(value) && value >= min && value <= max
  if (!factory.name.trim() || factory.name.length > 70) return 'Inserisci un nome azienda tra 1 e 70 caratteri.'
  if (!factory.unit.trim() || factory.unit.length > 14) return 'Indica un’unità di misura breve, per esempio t, pezzi o colli.'
  if (!number(factory.euroPerUnit, .01, 1000000) || !Number.isInteger(factory.teams) || !number(factory.teams, 1, 3)) return 'Usa un valore positivo per unità e da 1 a 3 squadre.'
  if (!factory.assets.some(asset => asset.kind === 'line') || factory.assets.length > maxAssets) return `Inserisci almeno una linea produttiva e al massimo ${maxAssets} componenti.`
  const ids = new Set(factory.assets.map(asset => asset.id))
  if (ids.size !== factory.assets.length || ids.has('')) return 'Gli identificativi dei componenti devono essere distinti.'
  for (const asset of factory.assets) {
    if (!asset.name.trim() || asset.name.length > 60) return 'Dai un nome a tutti i componenti (massimo 60 caratteri).'
    if (!Object.hasOwn(kindLabel, asset.kind) || ![1, 2, 3].includes(asset.priority) || !Number.isInteger(asset.duration) || !number(asset.duration, 1, 720)) return `Controlla tipo, importanza e durata di «${asset.name}». Usa durate intere da 1 a 720 minuti.`
    if (asset.kind === 'line' && (!number(asset.rate, .01, 100000) || !number(asset.due, 0, 720) || !number(asset.unitsPerOrder, .01, 100000))) return `Controlla la capacità, la soglia di ritardo e la quantità per ordine di «${asset.name}».`
    if (asset.dependencies.some(id => !ids.has(id)) || new Set(asset.dependencies).size !== asset.dependencies.length) return `Controlla le dipendenze di «${asset.name}».`
  }
  if (new Set(factory.assets.map(asset => asset.name.trim().toLocaleLowerCase('it'))).size !== ids.size) return 'Usa nomi diversi per distinguere i componenti.'
  if (hasCycle(factory.assets)) return 'Queste dipendenze formano un ciclo. Rimuovi un collegamento per poter stabilire cosa riparte per primo.'
}

export function hasCycle(assets: FactoryAsset[]) {
  const byId = new Map(assets.map(asset => [asset.id, asset]))
  const visited = new Set<string>()
  const visiting = new Set<string>()
  function visit(id: string): boolean {
    if (visiting.has(id)) return true
    if (visited.has(id)) return false
    visiting.add(id)
    const loop = byId.get(id)?.dependencies.some(visit) ?? false
    visiting.delete(id)
    visited.add(id)
    return loop
  }
  return assets.some(asset => visit(asset.id))
}

export function validateRun(input: RunInput) {
  const problem = validateFactory(input.factory)
  if (problem) return problem
  if (!Number.isFinite(input.durationPercent) || input.durationPercent < 50 || input.durationPercent > 200) return 'Imposta le durate tra il 50% e il 200%.'
  if (!input.event.failed.length || new Set(input.event.failed).size !== input.event.failed.length || input.event.failed.some(id => !input.factory.assets.some(asset => asset.id === id))) return 'Scegli almeno un componente interessato dal fermo.'
}
