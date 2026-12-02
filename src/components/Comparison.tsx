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
    <figcaption>Produzione oraria durante il ripristino</figcaption>
    <svg viewBox="0 0 450 154" role="img" aria-label="Capacità produttiva nel tempo. I risultati numerici sono nella tabella.">
      {[0, .33, .66, 1].map(tick => <g key={tick}><line x1="66" x2="419" y1={y(total*tick)} y2={y(total*tick)} className="chart-grid"/><text x="58" y={y(total*tick)+4} textAnchor="end">{decimal(total*tick)}</text></g>)}
      {[0, .25, .5, .75, 1].map(tick => <text key={tick} x={x(limit * tick)} y="145" textAnchor="middle">{Math.round(limit * tick)}′</text>)}
      <text x="10" y="15">{factory?.unit ?? 't'}/h</text>
      <path d={path(plans.optimized)} className="chart-optimized"/>
      <path d={path(plans.traditional)} className="chart-traditional"/>
    </svg>
    <div className="chart-legend"><span><i className="traditional-key"/> {referencePlanLabel}</span><span><i className="optimized-key"/> Restart Twin</span></div>
  </figure>
}

export function ComparisonSummary({ plans, factory }: { plans: Compared; factory: Factory }) {
  const summary = comparisonSummary(plans.traditional, plans.optimized)
  return <div className="comparison-summary" data-tutorial="summary">
    <FirstRestartDecision reference={plans.traditional} selected={plans.optimized} factory={factory}>
      <RecoveryComparison reference={plans.traditional} selected={plans.optimized} factory={factory}/>
      <p className="summary-completion">{summary.otherChanges[0]}</p>
      <div className="summary-panels">
        {[
          { ...summary.restart, title: 'Prima ripartenza', subtitle: 'Tempo dal guasto' },
          { ...summary.value, title: 'Produzione mancata stimata', subtitle: 'Valore in euro nelle prime 12 ore' },
        ].map(({ title, subtitle, traditional, proposed, change, trend }) =>
          <section className="summary-panel" key={title}>
            <header><h4>{title}</h4><p>{subtitle}</p></header>
            <dl><div><dt>{referencePlanLabel}</dt><dd>{traditional}</dd></div><div><dt>Restart Twin</dt><dd>{proposed}</dd></div></dl>
            <p className={`summary-change ${trend}`}>{change}</p>
          </section>
        )}
      </div>
    </FirstRestartDecision>
  </div>
}

export function Comparison({ plans, goal, factory, compact = false }: { plans: Compared; goal?: Goal; factory?: Factory; compact?: boolean }) {
  const explanation = goal ? outcome(plans.traditional, plans.optimized, goal) : undefined
  const metrics = [
    { title: 'Prima linea riavviata', detail: 'Dall’interruzione', format: firstRestart },
    { title: 'Ripristino completo', detail: 'Tutti i componenti', format: (p: Plan) => minutes(p.full) },
    { title: 'Produzione nelle prime 12 h', detail: 'Quantità prodotta', format: (p: Plan) => `${decimal(p.output)} ${factory?.unit ?? 't'}` },
    { title: 'Ordini a rischio di ritardo', detail: 'Stima nelle prime 12 h', format: (p: Plan) => p.lateOrders.toString() },
    { title: 'Valore stimato della produzione mancata', detail: 'Prime 12 h', format: estimatedValue },
  ]
  return <div className="comparison-grid">
    <article className="panel metric-panel" data-tutorial="metrics">
      <h3><ChartNoAxesCombined size={17}/> Confronto degli esiti</h3>
      <table className="metric-table">
        <thead><tr><th scope="col">Indicatore</th><th scope="col">{referencePlanLabel}</th><th scope="col">Restart Twin</th></tr></thead>
        <tbody>{metrics.map(metric => <tr key={metric.title}><th scope="row">{metric.title}<small>{metric.detail}</small></th><td>{metric.format(plans.traditional)}</td><td>{metric.format(plans.optimized)}</td></tr>)}</tbody>
      </table>
    </article>
    <article className="panel decision-panel">
      <ProductionChart plans={plans} factory={factory}/>
      <div className="decision" data-tutorial="decision"><h3><GitBranch size={17}/> Perché questo piano?</h3>
        {explanation ? <><p>{evaluatedPlanDescription} {explanation.reason}</p>{!compact && <p>{explanation.financial} {explanation.timing} {explanation.completion}</p>}</> : <p>Questo esempio valuta le sequenze in base alla produzione mancata, pesando le linee secondo le priorità impostate.</p>}
        <p>Il valore stimato misura la produzione mancata a un prezzo ipotetico. Profitto, spese di ripristino e danni reali richiedono informazioni aggiuntive.</p>
      </div>
    </article>
  </div>
}
