import type { ReactNode } from 'react'
import { minutes, referencePlanLabel, selectedPlanLabel } from '../simulation/engine'
import type { Plan, Step } from '../simulation/engine'
import type { Factory } from '../simulation/model'
import { restartDecision } from './restartDecision'
import { restartHeadline } from './comparisonSummary'

function unique(steps: Step[]) {
  return [...new Map(steps.map(step => [step.id, step])).values()].sort((a, b) => a.end - b.end)
}

function PlanSteps({ name, first, prerequisites, highlighted }: {
  name: string; first: Step[]; prerequisites: Step[]; highlighted?: string
}) {
  return <div className="restart-plan">
    <h4>{name}</h4>
    <ol>
      {unique(prerequisites).map(step => <li key={step.id}>
        <span>{step.name} disponibile</span><time>{minutes(step.end)}</time>
      </li>)}
      {first.map(step => <li className={step.id === highlighted ? 'restart-highlight' : 'restart-result'} key={step.id}>
        <span>{step.name} torna a produrre</span><time>{minutes(step.end)}</time>
      </li>)}
    </ol>
  </div>
}

export function FirstRestartDecision({ reference, selected, factory, children }: { reference: Plan; selected: Plan; factory: Factory; children: ReactNode }) {
  const decision = restartDecision(reference, selected, factory)
  const { candidate, previous, displaced, firstChange } = decision
  const earlier = candidate && previous && candidate.start < previous.start
  const requirements = candidate ? decision.selectedPrerequisites.filter(step => candidate.dependencies.includes(step.id)) : []
  const firstNames = (steps: Step[]) => steps.map(step => step.name).join(', ')
  const title = restartHeadline(reference, selected)
  return <section className="first-restart-decision" aria-label={title}>
    <h3>{title}</h3>
    {!candidate ? <p>Nessuna linea si ferma in questo scenario. Gli interventi ripristinano i componenti coinvolti mentre la produzione continua.</p> : <>
      <p className="restart-explanation">
        {earlier ? <>{requirements.length > 0 && <>{requirements.map(step => `«${step.name}»`).join(' e ')} {requirements.length === 1 ? 'è già disponibile' : 'sono già disponibili'}.{' '}</>}
          <strong>A {minutes(candidate.start)}, {selectedPlanLabel} avvia il ripristino di {candidate.name}.</strong>{' '}
          {displaced && <>Il piano di riferimento sta ancora ripristinando «{displaced.name}».{' '}</>}
          {candidate.name} torna a produrre a <strong>{minutes(candidate.end)}</strong>.{firstChange <= 0
            && <> Il piano di riferimento raggiunge la prima ripartenza {firstChange === 0 ? 'allo stesso momento' : 'prima'}, a {minutes(reference.restart)}.</>}</>
          : firstChange === 0 ? <>La prima ripartenza avviene dopo <strong>{minutes(selected.restart)}</strong> con entrambi i piani.{firstNames(decision.referenceFirst) !== firstNames(decision.selectedFirst) && <> Riparte prima {firstNames(decision.referenceFirst)} con «{referencePlanLabel}» e {firstNames(decision.selectedFirst)} con {selectedPlanLabel}.</>}</>
          : <>Con {selectedPlanLabel} <strong>{firstNames(decision.selectedFirst)}</strong> {decision.selectedFirst.length === 1 ? 'torna' : 'tornano'} a produrre dopo {minutes(selected.restart)}.{firstChange < 0 && <> Il piano di riferimento raggiunge la prima ripartenza prima, dopo {minutes(reference.restart)}.</>}</>}
      </p>
    </>}
    {children}
    {candidate && <details className="sim-disclosure restart-details">
      <summary>Interventi e dipendenze</summary>
      <div className="restart-plans">
        <PlanSteps name={referencePlanLabel} first={decision.referenceFirst} prerequisites={decision.referencePrerequisites}/>
        <PlanSteps name={selectedPlanLabel} first={decision.selectedFirst} prerequisites={decision.selectedPrerequisites} highlighted={earlier ? candidate.id : undefined}/>
      </div>
    </details>}
  </section>
}
