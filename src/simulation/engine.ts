import { horizon } from './data'
import type { ComponentId, Parameters, ScenarioId } from './data'
import { demoInput, validateRun } from './model'
import type { FactoryAsset, RunInput } from './model'

export type Task = { id: string; name: string; duration: number; dependencies: string[] }
export type Step = Task & { start: number; end: number; team: number }
export type Plan = { steps: Step[]; restart: number; full: number; output: number; lateOrders: number; loss: number; score: number; priorityDelay: number }
export type Status = 'online' | 'offline' | 'recovery'
export type Goal = 'economic' | 'quick' | 'balanced'
export type Strategy = 'traditional' | 'optimized'
export type PlanSet = Record<Goal | Strategy, Plan>

export const referencePlanLabel = 'Priorità ai servizi'
export const selectedPlanLabel = 'Restart Twin'
export const evaluatedPlanDescription = 'Restart Twin mostra il miglior piano tra quelli valutati dal modello per l’obiettivo scelto.'

export const goals = {
  economic: { label: 'Minore perdita di produzione', description: 'Riduce il valore stimato della produzione mancata. A parità, preferisce la prima ripartenza più rapida.' },
  quick: { label: 'Ripartenza rapida', description: 'Anticipa la prima linea coinvolta che torna a produrre. A parità, preferisce la perdita stimata minore.' },
  balanced: { label: 'Bilanciata', description: 'Combina impatto economico, linea che riparte per prima, ripristino completo e impatto ponderato per importanza.' },
} satisfies Record<Goal, { label: string; description: string }>

function blocked(asset: FactoryAsset, direct: Set<string>, byId: Map<string, FactoryAsset>): boolean {
  return direct.has(asset.id) || asset.dependencies.some(id => blocked(byId.get(id)!, direct, byId))
}

function tasksFor(input: RunInput): Task[] {
  const { factory, event } = input
  const direct = new Set(event.failed)
  const byId = new Map(factory.assets.map(asset => [asset.id, asset]))
  const affected = factory.assets.filter(asset => direct.has(asset.id) || (asset.kind === 'line' && blocked(asset, direct, byId)))
  const taskIds = new Set(affected.map(asset => asset.id))
  function prerequisites(id: string): string[] {
    return taskIds.has(id) ? [id] : byId.get(id)!.dependencies.flatMap(prerequisites)
  }
  return affected.map(asset => ({
    id: asset.id, name: asset.name,
    duration: Math.max(1, Math.round(asset.duration * input.durationPercent / 100)),
    dependencies: [...new Set(asset.dependencies.flatMap(prerequisites))],
  }))
}

function schedule(order: Task[], input: RunInput): Plan {
  const ends = new Map<string, number>()
  const teams = Array<number>(input.factory.teams).fill(0)
  const steps = order.map(task => {
    const start = Math.max(Math.min(...teams), ...task.dependencies.map(id => ends.get(id)!))
    const team = teams.reduce((selected, ready, index) => ready <= start && (selected < 0 || ready > teams[selected]) ? index : selected, -1)
    const end = start + task.duration
    ends.set(task.id, end)
    teams[team] = end
    return { ...task, start, end, team: team + 1 }
  }).sort((a, b) => a.start - b.start)

  const productive = input.factory.assets.filter(asset => asset.kind === 'line')
  const lost = (asset: FactoryAsset) => asset.rate * Math.min(horizon, ends.get(asset.id) ?? 0) / 60
  const lostUnits = productive.reduce((sum, asset) => sum + lost(asset), 0)
  const restarts = productive.flatMap(asset => ends.get(asset.id) ?? [])
  const lateOrders = productive.reduce((sum, asset) => {
    const late = Math.max(0, Math.min(horizon, ends.get(asset.id) ?? 0) - asset.due)
    return sum + Math.ceil(asset.rate * late / (60 * asset.unitsPerOrder))
  }, 0)
  return {
    steps, restart: restarts.length ? Math.min(...restarts) : 0, full: Math.max(0, ...ends.values()),
    output: productive.reduce((sum, asset) => sum + asset.rate * horizon / 60, 0) - lostUnits,
    lateOrders, loss: lostUnits * input.factory.euroPerUnit,
    score: productive.reduce((sum, asset) => sum + lost(asset) * asset.priority, 0) * input.factory.euroPerUnit,
    priorityDelay: input.factory.assets.reduce((sum, asset) => sum + asset.priority * Math.min(horizon, ends.get(asset.id) ?? 0), 0),
  }
}

function traditionalOrder(tasks: Task[], input: RunInput) {
  const productiveIds = new Set(input.factory.assets.filter(asset => asset.kind === 'line').map(asset => asset.id))
  const waiting = [...tasks.filter(task => !productiveIds.has(task.id)), ...tasks.filter(task => productiveIds.has(task.id))]
  const order: Task[] = []
  const placed = new Set<string>()
  while (waiting.length) {
    const next = waiting.findIndex(task => task.dependencies.every(id => placed.has(id)))
    const task = waiting.splice(next, 1)[0]
    order.push(task)
    placed.add(task.id)
  }
  return order
}

function compare(a: number[], b: number[]) {
  for (let index = 0; index < a.length; index++) {
    const difference = a[index] - b[index]
    if (Math.abs(difference) > 1e-8) return difference < 0
  }
  return false
}

export function planRun(input: RunInput): PlanSet {
  const error = validateRun(input)
  if (error) throw new Error(error)
  const tasks = tasksFor(input)
  const traditional = schedule(traditionalOrder(tasks, input), input)
  const best: PlanSet = { traditional, optimized: traditional, economic: traditional, quick: traditional, balanced: traditional }
  const baseline = input.factory.assets.reduce((sum, asset) => sum + (asset.kind === 'line' ? asset.rate : 0), 0) * horizon / 60 * input.factory.euroPerUnit
  const longest = tasks.reduce((sum, task) => sum + task.duration, 0)
  const allPriority = input.factory.assets.reduce((sum, asset) => sum + asset.priority, 0) * horizon
  const rank = {
    economic: (p: Plan) => [p.loss, p.restart, p.full],
    quick: (p: Plan) => [p.restart, p.loss, p.full],
    balanced: (p: Plan) => [
      .35 * p.loss / baseline + .30 * p.score / (3 * baseline) + .15 * p.restart / longest + .10 * p.full / longest + .10 * p.priorityDelay / allPriority,
      p.loss, p.full,
    ],
    optimized: (p: Plan) => [p.score, p.full],
  }
  function visit(order: Task[], waiting: Task[], placed: Set<string>) {
    if (!waiting.length) {
      const candidate = schedule(order, input)
      for (const key of ['economic', 'quick', 'balanced', 'optimized'] as const) {
        if (compare(rank[key](candidate), rank[key](best[key]))) best[key] = candidate
      }
      return
    }
    for (const task of waiting) {
      if (!task.dependencies.every(id => placed.has(id))) continue
      placed.add(task.id)
      order.push(task)
      visit(order, waiting.filter(item => item !== task), placed)
      order.pop()
      placed.delete(task.id)
    }
  }
  visit([], tasks, new Set())
  return best
}

export function simulate(scenarioId: ScenarioId, parameters: Parameters) {
  const { traditional, optimized } = planRun(demoInput(scenarioId, parameters))
  return { traditional, optimized }
}

export function readyTasks(input: RunInput, selection: readonly string[]) {
  return tasksFor(input).filter(task => !selection.includes(task.id) && task.dependencies.every(id => selection.includes(id)))
}

export function evaluateSelection(input: RunInput, selection: readonly string[]) {
  const tasks = tasksFor(input)
  if (selection.length !== tasks.length || new Set(selection).size !== tasks.length) return undefined
  const order: Task[] = []
  const placed = new Set<string>()
  for (const id of selection) {
    const task = tasks.find(candidate => candidate.id === id)
    if (!task || !task.dependencies.every(dependency => placed.has(dependency))) return undefined
    order.push(task)
    placed.add(id)
  }
  return schedule(order, input)
}

const demoAssets = demoInput('datacenter').factory.assets

export function assetStatus(plan: Plan | undefined, id: string, minute: number, assets: FactoryAsset[]): Status {
  const step = plan?.steps.find(task => task.id === id)
  if (step) {
    if (minute >= step.end) return 'online'
    return minute > 0 && minute >= step.start ? 'recovery' : 'offline'
  }
  return assets.find(asset => asset.id === id)?.dependencies.some(dependency => assetStatus(plan, dependency, minute, assets) !== 'online') ? 'offline' : 'online'
}

export function statusAt(plan: Plan | undefined, id: ComponentId, minute: number): Status {
  return assetStatus(plan, id, minute, demoAssets)
}

export function capacityAt(plan: Plan | undefined, minute: number, assets: FactoryAsset[]) {
  return assets.reduce((sum, asset) => sum + (asset.kind === 'line' && assetStatus(plan, asset.id, minute, assets) === 'online' ? asset.rate : 0), 0)
}

export function rateAt(plan: Plan | undefined, minute: number) {
  return capacityAt(plan, minute, demoAssets)
}

export const minutes = (value: number) => value === 0 ? '0 min' : value < 60 ? `${value} min` : `${Math.floor(value / 60)} h ${String(value % 60).padStart(2, '0')}`
export const decimal = (value: number) => new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 }).format(value)
export const euros = (value: number) => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value)

export function outcome(traditional: Plan, selected: Plan, goal: Goal, english = false) {
  const delta = Math.round((traditional.loss - selected.loss) * 100) / 100
  const restart = traditional.restart - selected.restart
  const full = traditional.full - selected.full
  const firstLine = selected.steps.find(step => step.end === selected.restart)
  if (english) return {
    reason: {
      economic: 'The model prioritises a lower estimated value of lost production.',
      quick: 'The model prioritises the earliest first restart.',
      balanced: 'The model weighs lost production, restart timing and production priorities.',
    }[goal],
    financial: delta === 0 ? 'Both plans estimate the same value of lost production.'
      : `${delta > 0 ? 'Restart Twin' : 'The services-first plan'} estimates ${euros(Math.abs(delta))} less lost production.`,
    timing: !selected.restart ? 'No line stops.' : restart === 0 ? 'The first line restarts at the same time.'
      : `The first line restarts ${minutes(Math.abs(restart))} ${restart > 0 ? 'earlier' : 'later'} with Restart Twin.`,
    completion: full === 0 ? 'Full recovery takes the same time.'
      : `Full recovery takes ${minutes(Math.abs(full))} ${full > 0 ? 'less' : 'more'} with Restart Twin.`,
    next: firstLine && selected.restart ? `Check the prerequisites and team availability for the first restart at ${minutes(selected.restart)}.`
      : 'Consider checking the services that remain unavailable.',
  }
  return {
    reason: goals[goal].description,
    financial: delta > 0 ? `Il piano Restart Twin stima ${euros(delta)} in meno di produzione mancata.` : delta < 0 ? `Il piano «${referencePlanLabel}» è più conveniente per questo indicatore, di ${euros(-delta)}.` : 'I due piani stimano lo stesso valore della produzione mancata.',
    timing: !selected.restart ? 'Nessuna linea si ferma.' : restart === 0 ? 'La prima linea riparte allo stesso minuto.' : `La prima linea riparte ${minutes(Math.abs(restart))} ${restart > 0 ? 'prima' : 'dopo'} con Restart Twin.`,
    completion: full === 0 ? 'Il ripristino completo richiede lo stesso tempo.' : `Il ripristino completo richiede ${minutes(Math.abs(full))} ${full > 0 ? 'in meno' : 'in più'} con Restart Twin.`,
    next: firstLine && selected.restart ? `Verifica la disponibilità dei prerequisiti e della squadra assegnata alla prima ripartenza, prevista a ${minutes(selected.restart)}.` : 'Valuta se dare priorità alla verifica dei servizi rimasti indisponibili.',
  }
}
