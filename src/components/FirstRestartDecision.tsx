import { useInterfaceLanguage } from './LanguageProvider'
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
  const { t } = useInterfaceLanguage()
  return <div className="restart-plan">
    <h4>{t(name)}</h4>
    <ol>
      {unique(prerequisites).map(step => <li key={step.id}>
        <span>{t(step.name)} {t('disponibile')}</span><time>{minutes(step.end)}</time>
      </li>)}
      {first.map(step => <li className={step.id === highlighted ? 'restart-highlight' : 'restart-result'} key={step.id}>
        <span>{t(step.name)} {t('torna a produrre')}</span><time>{minutes(step.end)}</time>
      </li>)}
    </ol>
  </div>
}

export function FirstRestartDecision({ reference, selected, factory, children }: { reference: Plan; selected: Plan; factory: Factory; children: ReactNode }) {
  const { language, t } = useInterfaceLanguage()
  const decision = restartDecision(reference, selected, factory)
  const { candidate, previous, displaced, firstChange } = decision
  const earlier = candidate && previous && candidate.start < previous.start
  const requirements = candidate ? decision.selectedPrerequisites.filter(step => candidate.dependencies.includes(step.id)) : []
  const firstNames = (steps: Step[]) => steps.map(step => step.name).join(', ')
  const title = restartHeadline(reference, selected, language === 'en')
  return <section className="first-restart-decision" aria-label={title}>
    <h3>{t(title)}</h3>
    {!candidate ? <p>{t("Nessuna linea si ferma in questo scenario. Gli interventi ripristinano i componenti coinvolti mentre la produzione continua.")}</p> : <>
      <p className="restart-explanation">
        {language === 'en' ? <>
          {requirements.length > 0 && <>Available prerequisites: {requirements.map(step => t(step.name)).join(', ')}.{' '}</>}
          {earlier && <>Restart Twin starts work on {t(candidate.name)} at <strong>{minutes(candidate.start)}</strong>.{' '}</>}
          {earlier && displaced && <>The baseline plan is still restoring {t(displaced.name)}.{' '}</>}
          {decision.selectedFirst.map(step => t(step.name)).join(', ')} {decision.selectedFirst.length === 1 ? 'resumes' : 'resume'} production at <strong>{minutes(selected.restart)}</strong> with Restart Twin. The baseline first restart is at <strong>{minutes(reference.restart)}</strong>.
        </> : earlier ? <>{requirements.length > 0 && <>{requirements.map(step => `«${t(step.name)}»`).join(' e ')} {requirements.length === 1 ? 'è già disponibile' : 'sono già disponibili'}.{' '}</>}
          <strong>A {minutes(candidate.start)}, {t(selectedPlanLabel)} avvia il ripristino di {t(candidate.name)}.</strong>{' '}
          {displaced && <>Il piano di riferimento sta ancora ripristinando «{t(displaced.name)}».{' '}</>}
          {t(candidate.name)} torna a produrre a <strong>{minutes(candidate.end)}</strong>.{firstChange <= 0
            && <> Il piano di riferimento raggiunge la prima ripartenza {firstChange === 0 ? 'allo stesso momento' : 'prima'}, a {minutes(reference.restart)}.</>}</>
          : firstChange === 0 ? <>La prima ripartenza avviene dopo <strong>{minutes(selected.restart)}</strong> con entrambi i piani.{firstNames(decision.referenceFirst) !== firstNames(decision.selectedFirst) && <> Riparte prima {t(firstNames(decision.referenceFirst))} con «{t(referencePlanLabel)}» e {t(firstNames(decision.selectedFirst))} con {t(selectedPlanLabel)}.</>}</>
          : <>Con {t(selectedPlanLabel)} <strong>{t(firstNames(decision.selectedFirst))}</strong> {decision.selectedFirst.length === 1 ? 'torna' : 'tornano'} a produrre dopo {minutes(selected.restart)}.{firstChange < 0 && <> Il piano di riferimento raggiunge la prima ripartenza prima, dopo {minutes(reference.restart)}.</>}</>}
      </p>
    </>}
    {children}
    {candidate && <details className="sim-disclosure restart-details">
      <summary>{t("Interventi e dipendenze")}</summary>
      <div className="restart-plans">
        <PlanSteps name={referencePlanLabel} first={decision.referenceFirst} prerequisites={decision.referencePrerequisites}/>
        <PlanSteps name={selectedPlanLabel} first={decision.selectedFirst} prerequisites={decision.selectedPrerequisites} highlighted={earlier ? candidate.id : undefined}/>
      </div>
    </details>}
  </section>
}
