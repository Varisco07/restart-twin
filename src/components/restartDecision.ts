import type { Plan, Step } from '../simulation/engine'
import type { Factory } from '../simulation/model'

function firstLines(plan: Plan, factory: Factory) {
  const lineIds = new Set(factory.assets.filter(asset => asset.kind === 'line').map(asset => asset.id))
  return plan.steps.filter(step => lineIds.has(step.id) && step.end === plan.restart)
}

function prerequisites(plan: Plan, step: Step) {
  return step.dependencies.flatMap(id => plan.steps.find(item => item.id === id) ?? [])
}

export function restartDecision(reference: Plan, selected: Plan, factory: Factory) {
  const referenceFirst = firstLines(reference, factory)
  const selectedFirst = firstLines(selected, factory)
  const candidate = selectedFirst[0]
  const previous = reference.steps.find(step => step.id === candidate?.id)
  const displaced = candidate && previous && candidate.start < previous.start
    ? reference.steps.find(step => step.team === candidate.team &&
        step.start <= candidate.start && step.end > candidate.start && step.id !== candidate.id)
    : undefined

  return {
    referenceFirst,
    selectedFirst,
    candidate,
    previous,
    displaced,
    referencePrerequisites: referenceFirst.flatMap(step => prerequisites(reference, step)),
    selectedPrerequisites: selectedFirst.flatMap(step => prerequisites(selected, step)),
    firstChange: reference.restart - selected.restart,
    productionChange: selected.output - reference.output,
    sameCompletion: reference.full === selected.full,
  }
}
