import { PlanTimeline } from './PlanTimeline'
import { useInterfaceLanguage } from './LanguageProvider'
import { ChartNoAxesCombined, GitBranch } from 'lucide-react'
import { factoryRate, lines } from '../simulation/data'
import { capacityAt, decimal, minutes, outcome, rateAt, referencePlanLabel, evaluatedPlanDescription } from '../simulation/engine'
import type { Goal, Plan, Strategy } from '../simulation/engine'
import { FirstRestartDecision } from './FirstRestartDecision'
import { RecoveryComparison } from './RecoveryComparison'
import type { Factory } from '../simulation/model'
import { comparisonSummary, estimatedValue, firstRestart } from './comparisonSummary'

type Compared = Record<Strategy, Plan>

function ProductionChart({ plans, factory }: { plans: Compared; factory?: Factory }) {
  const { t } = useInterfaceLanguage()
  const limit = Math.max(60, Math.ceil(Math.max(plans.traditional.full, plans.optimized.full) / 60) * 60)
  const total = factory ? capacityAt(undefined, 0, factory.assets) : factoryRate
  const x = (minute: number) => 66 + (minute / limit) * 353
  const y = (rate: number) => 124 - (rate / total) * 96
  function path(plan: Plan) {
    const productive = factory?.assets.filter(asset => asset.kind === 'line') ?? lines
    const events = [...new Set(plan.steps.filter(step => productive.some(line => line.id === step.id)).map(step => step.end))]
    events.sort((a, b) => a - b)
    const rate = (time: number) => factory ? capacityAt(plan, time, factory.assets) : rateAt(plan, time)
    return `M ${x(0)},${y(rate(0))}${events.map(time => ` H ${x(time)} V ${y(rate(time))}`).join('')} H ${x(limit)}`
  }
  return <figure className="chart">
    <figcaption>{t("Produzione oraria durante il ripristino")}</figcaption>
    <svg viewBox="0 0 450 154" role="img" aria-label={t("Capacità produttiva nel tempo. I risultati numerici sono nella tabella.")}>
      {[0, .33, .66, 1].map(tick => <g key={tick}><line x1="66" x2="419" y1={y(total*tick)} y2={y(total*tick)} className="chart-grid"/><text x="58" y={y(total*tick)+4} textAnchor="end">{decimal(total*tick)}</text></g>)}
      {[0, .25, .5, .75, 1].map(tick => <text key={tick} x={x(limit * tick)} y="145" textAnchor="middle">{Math.round(limit * tick)}′</text>)}
      <text x="10" y="15">{factory?.unit ?? 't'}/h</text>
      <path d={path(plans.optimized)} className="chart-optimized"/>
      <path d={path(plans.traditional)} className="chart-traditional"/>
    </svg>
    <div className="chart-legend"><span><i className="traditional-key"/> {t(referencePlanLabel)}</span><span><i className="optimized-key"/> Restart Twin</span></div>
  </figure>
}

export function ComparisonSummary({ plans, factory }: { plans: Compared; factory: Factory }) {
  const { language, t } = useInterfaceLanguage()
  const summary = comparisonSummary(plans.traditional, plans.optimized, language === 'en')
  function percent(baseline: number, proposed: number) {
    if (baseline <= 0 || proposed === baseline) return undefined
    return new Intl.NumberFormat(language, { style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 1 })
      .format((proposed - baseline) / baseline)
  }
  return <div className="comparison-summary" data-tutorial="summary">
    <FirstRestartDecision reference={plans.traditional} selected={plans.optimized} factory={factory}>
      <RecoveryComparison reference={plans.traditional} selected={plans.optimized} factory={factory}/>

      <div className="summary-panels">
        {[
          { ...summary.restart, delta: percent(plans.traditional.restart, plans.optimized.restart), title: 'Prima ripartenza', subtitle: 'Tempo dal guasto' },
          { traditional: minutes(plans.traditional.full), proposed: minutes(plans.optimized.full), change: summary.otherChanges[0], trend: 'even', delta: percent(plans.traditional.full, plans.optimized.full), title: 'Ripristino completo', subtitle: 'Tempo dal guasto' },
          { ...summary.value, delta: percent(plans.traditional.loss, plans.optimized.loss), title: 'Produzione mancata stimata', subtitle: 'Valore in euro nelle prime 12 ore' },
        ].map(({ title, subtitle, traditional, proposed, change, trend, delta }) =>
          <section className="summary-panel" key={title}>
            <header><h4>{t(title)}</h4><p>{t(subtitle)}</p></header>
            <dl><div><dt>{t(referencePlanLabel)}</dt><dd>{t(traditional)}</dd></div><div><dt>Restart Twin</dt><dd>{t(proposed)}</dd></div></dl>
            <p className={`summary-change ${trend}`}>{t(change)}</p>
            {delta && <small>{t('Differenza rispetto al piano di riferimento')} · {delta}</small>}
          </section>
        )}
      </div>
      <PlanTimeline reference={plans.traditional} selected={plans.optimized}/>
    </FirstRestartDecision>
  </div>
}

export function Comparison({ plans, goal, factory, compact = false }: { plans: Compared; goal?: Goal; factory?: Factory; compact?: boolean }) {
  const { language, t } = useInterfaceLanguage()
  const explanation = goal ? outcome(plans.traditional, plans.optimized, goal, language === 'en') : undefined
  const metrics = [
    { title: 'Prima linea riavviata', detail: 'Dall’interruzione', format: firstRestart },
    { title: 'Ripristino completo', detail: 'Tutti i componenti', format: (p: Plan) => minutes(p.full) },
    { title: 'Produzione nelle prime 12 h', detail: 'Quantità prodotta', format: (p: Plan) => `${decimal(p.output)} ${factory?.unit ?? 't'}` },
    { title: 'Ordini a rischio di ritardo', detail: 'Stima nelle prime 12 h', format: (p: Plan) => p.lateOrders.toString() },
    { title: 'Valore stimato della produzione mancata', detail: 'Prime 12 h', format: estimatedValue },
  ]
  return <div className="comparison-grid">
    <article className="panel metric-panel" data-tutorial="metrics">
      <h3><ChartNoAxesCombined size={17}/> {t("Confronto degli esiti")}</h3>
      <table className="metric-table">
        <thead><tr><th scope="col">{t("Indicatore")}</th><th scope="col">{t(referencePlanLabel)}</th><th scope="col">Restart Twin</th></tr></thead>
        <tbody>{metrics.map(metric => <tr key={metric.title}><th scope="row">{t(metric.title)}<small>{t(metric.detail)}</small></th><td>{t(metric.format(plans.traditional))}</td><td>{t(metric.format(plans.optimized))}</td></tr>)}</tbody>
      </table>
    </article>
    <article className="panel decision-panel">
      <ProductionChart plans={plans} factory={factory}/>
      <div className="decision" data-tutorial="decision"><h3><GitBranch size={17}/> {t("Perché questo piano?")}</h3>
        {explanation ? <><p>{t(evaluatedPlanDescription)} {t(explanation.reason)}</p>{!compact && <p>{t(explanation.financial)} {t(explanation.timing)} {t(explanation.completion)}</p>}</> : <p>{t("Questo esempio valuta le sequenze in base alla produzione mancata, pesando le linee secondo le priorità impostate.")}</p>}
        <p>{t("Il valore stimato misura la produzione mancata a un prezzo ipotetico. Profitto, spese di ripristino e danni reali richiedono informazioni aggiuntive.")}</p>
      </div>
    </article>
  </div>
}
