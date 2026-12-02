import { ArrowDown } from 'lucide-react'
import { capacityAt, decimal, minutes, referencePlanLabel, selectedPlanLabel } from '../simulation/engine'
import type { Plan, Step } from '../simulation/engine'
import type { Factory } from '../simulation/model'
import { restartDecision } from './restartDecision'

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

export function FirstRestartDecision({ reference, selected, factory }: { reference: Plan; selected: Plan; factory: Factory }) {
  const decision = restartDecision(reference, selected, factory)
  const { candidate, previous, displaced, firstChange, productionChange, sameCompletion } = decision
  const earlier = candidate && previous && candidate.start < previous.start
  const requirements = candidate ? decision.selectedPrerequisites.filter(step => candidate.dependencies.includes(step.id)) : []
  const firstNames = (steps: Step[]) => steps.map(step => step.name).join(', ')
  const title = !decision.referenceFirst.length && !decision.selectedFirst.length
    ? 'Cosa succede alla produzione?'
    : firstChange > 0 ? 'Perché questa linea riparte prima?'
    : firstChange === 0 ? 'Quando riparte la prima linea?'
    : 'Come cambia la prima ripartenza?'
  return <section className="first-restart-decision" aria-label={title}>
    <h3>{title}</h3>
    {!candidate ? <p>Nessuna linea si ferma in questo scenario. Gli interventi ripristinano i componenti coinvolti mentre la produzione continua.</p> : <>
      <p className="restart-explanation">
        {earlier ? <><strong>{selectedPlanLabel} inizia a ripristinare {candidate.name} a {minutes(candidate.start)} dal guasto.</strong>{' '}
          {requirements.length > 0 && <>{requirements.map(step => `«${step.name}»`).join(' e ')} {requirements.length === 1 ? 'è già disponibile' : 'sono già disponibili'}.{' '}</>}
          {displaced && <>A quel punto il piano di riferimento sta eseguendo «{displaced.name}».{' '}</>}
          {candidate.name} torna a produrre dopo {minutes(candidate.end)}, rispetto a {minutes(previous.end)} con «{referencePlanLabel}».{firstChange <= 0 && <> La prima ripartenza con il piano di riferimento avviene {firstChange === 0 ? 'allo stesso tempo' : 'prima'}, dopo {minutes(reference.restart)}.</>}</>
          : firstChange === 0 ? <>La prima ripartenza avviene dopo <strong>{minutes(selected.restart)}</strong> con entrambi i piani.{firstNames(decision.referenceFirst) !== firstNames(decision.selectedFirst) && <> Riparte prima {firstNames(decision.referenceFirst)} con «{referencePlanLabel}» e {firstNames(decision.selectedFirst)} con {selectedPlanLabel}.</>}</>
          : <>Con {selectedPlanLabel} <strong>{firstNames(decision.selectedFirst)}</strong> {decision.selectedFirst.length === 1 ? 'torna' : 'tornano'} a produrre dopo {minutes(selected.restart)}.{firstChange < 0 && <> Il piano di riferimento raggiunge la prima ripartenza prima, dopo {minutes(reference.restart)}.</>}</>}
      </p>
      <div className="restart-plans">
        <PlanSteps name={referencePlanLabel} first={decision.referenceFirst} prerequisites={decision.referencePrerequisites}/>
        <PlanSteps name={selectedPlanLabel} first={decision.selectedFirst} prerequisites={decision.selectedPrerequisites} highlighted={earlier ? candidate.id : undefined}/>
      </div>
      {(firstChange !== 0 || Math.abs(productionChange) >= .05) && <p className="restart-effects"><ArrowDown size={16} aria-hidden="true"/><span>
        {firstChange !== 0 && <>{decimal(capacityAt(selected, selected.restart, factory.assets) - capacityAt(selected, 0, factory.assets))} {factory.unit}/h tornano disponibili alla prima ripartenza con {selectedPlanLabel}.{' '}</>}
        {Math.abs(productionChange) >= .05 && <>Nelle prime 12 h il modello stima <strong>{decimal(Math.abs(productionChange))} {factory.unit} in {productionChange > 0 ? 'più' : 'meno'}</strong> rispetto al riferimento.{' '}</>}
        {sameCompletion && <>Il ripristino completo resta uguale per entrambi.</>}
      </span></p>}
    </>}
  </section>
}
