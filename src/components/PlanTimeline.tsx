import { useInterfaceLanguage } from './LanguageProvider'
import { minutes, referencePlanLabel } from '../simulation/engine'
import type { Plan } from '../simulation/engine'

export function PlanTimeline({ reference, selected }: { reference: Plan; selected: Plan }) {
  const { language, t } = useInterfaceLanguage()
  const english = language === 'en'
  const scale = Math.max(reference.full, selected.full, 1)
  const completed = english ? 'completed' : 'completato'
  return <section className="plan-timeline">
    <h4>{english ? 'Recovery timelines' : 'Timeline dei ripristini'}</h4>
    <p>{english ? 'Same scale for both plans. Open the task list for exact times.' : 'Stessa scala per entrambi i piani. Apri gli interventi per leggere gli orari.'}</p>
    {[{ name: t(referencePlanLabel), plan: reference }, { name: 'Restart Twin', plan: selected }].map(({ name, plan }) =>
      <div className="plan-timeline-row" key={name}>
        <strong>{name}</strong>
        <svg viewBox="0 0 600 26" preserveAspectRatio="none" aria-hidden="true">
          <line x1="6" x2="594" y1="13" y2="13" stroke="var(--line)" strokeWidth="2"/>
          {plan.steps.map(step => <line key={step.id} x1={6 + 588 * step.end / scale} x2={6 + 588 * step.end / scale} y1="4" y2="22" stroke="var(--blue-light)" strokeWidth="3" vectorEffect="non-scaling-stroke"/>)}
        </svg>
        <details><summary>{english ? 'Tasks and completion times' : 'Interventi e orari di completamento'}</summary>
          <ul>{[...plan.steps].sort((a, b) => a.end - b.end).map(step =>
            <li key={step.id}>{t(step.name)} · {completed} <time>{minutes(step.end)}</time></li>)}</ul>
        </details>
      </div>)}
    <div className="plan-timeline-scale"><span>0 min</span><span>{minutes(scale)}</span></div>
  </section>
}
