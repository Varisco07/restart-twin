import { useInterfaceLanguage } from '../components/LanguageProvider'
import { useMemo, useState } from 'react'
import { Download, Save } from 'lucide-react'
import { Comparison, ComparisonSummary } from '../components/Comparison'
import { statusLabel } from '../components/FactoryMap'
import { assetStatus, capacityAt, decimal, goals, minutes, planRun } from '../simulation/engine'
import type { Goal } from '../simulation/engine'
import { kindLabel } from '../simulation/model'
import type { RunInput } from '../simulation/model'
import { saveRun } from './storage'
import { ShareRun } from './ShareRun'

export function GoalPicker({ goal, onChange }: { goal: Goal; onChange: (goal: Goal) => void }) {
  const { t } = useInterfaceLanguage()
  return <label className="goal-picker">{t("Obiettivo di Restart Twin")}
    <select value={goal} onChange={event => onChange(event.target.value as Goal)}>{Object.entries(goals).map(([key, option]) => <option key={key} value={key}>{t(option.label)}</option>)}</select>
  </label>
}

export function ReportButton({ input, goal }: { input: RunInput; goal: Goal }) {
  const { t } = useInterfaceLanguage()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function download() {
    setBusy(true)
    setMessage('')
    try {
      const { makeReport } = await import('./report')
      makeReport(input, goal).save(`Restart-Twin-${input.factory.name.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 60)}.pdf`)
      setMessage('Report generato.')
    } catch {
      setMessage('Il PDF non è stato generato. Riprova.')
    } finally {
      setBusy(false)
    }
  }
  return <div className="report-action"><button className="button button-outline" disabled={busy} onClick={() => void download()}><Download size={17}/> {t(busy ? 'Generazione PDF…' : 'Scarica report PDF')}</button>{message && <small role="status">{t(message)}</small>}</div>
}

export function RunResult({ input, initialGoal = 'economic', runId }: { input: RunInput; initialGoal?: Goal; runId?: string }) {
  const { t } = useInterfaceLanguage()
  const [goal, setGoal] = useState<Goal>(initialGoal)
  const [minute, setMinute] = useState(0)
  const [id, setId] = useState(runId)
  const [message, setMessage] = useState('')
  const plans = useMemo(() => planRun(input), [input])
  const plan = plans[goal]
  const compared = { traditional: plans.traditional, optimized: plan }
  const clock = Math.min(minute, plan.full)
  const { factory } = input
  function save() {
    const item = saveRun(input, goal, id)
    if (item) setId(item.id)
    setMessage(item ? 'Simulazione salvata in questo browser.' : 'Salvataggio non riuscito. Lo spazio locale potrebbe essere esaurito.')
  }
  return <section className="result-flow" aria-label={t("Risultato della simulazione")}>
    <div className="work-row">
      <div><h2>{t(input.event.name)}</h2><p>{t(input.event.description)}</p></div>
      <GoalPicker goal={goal} onChange={value => { setGoal(value); setMinute(0) }}/>
    </div>
    <ComparisonSummary key={goal} plans={compared} factory={factory}/>
    <div className="work-actions"><ReportButton input={input} goal={goal}/><ShareRun input={input} goal={goal}/><button className="button button-outline" onClick={save}><Save size={16}/> {t("Salva nello storico")}</button>{message && <p role="status">{t(message)}</p>}</div>
    <p className="save-result-note">{t("Salva nello storico conserva questa interruzione e l’obiettivo selezionato.")}</p>
    <details className="sim-disclosure"><summary>{t("Tabella, grafico e metodo")}</summary>
      <Comparison plans={compared} goal={goal} factory={factory} compact/>
    </details>
    <div className="panel work-panel">
      <div className="work-row"><div><h3>{t("Ripresa della fabbrica")}</h3><p>{t("Sposta il cursore per seguire lo stato dei componenti.")}</p></div><strong>{minutes(clock)} · {decimal(capacityAt(plan, clock, factory.assets))} {factory.unit}/h</strong></div>
      <input type="range" aria-label={t("Tempo simulato")} aria-valuetext={minutes(clock)} min="0" max={plan.full} value={clock} onChange={event => setMinute(Number(event.target.value))}/>
      <ul className="asset-status-list">{factory.assets.map(asset => {
        const status = assetStatus(plan, asset.id, clock, factory.assets)
        const step = plan.steps.find(item => item.id === asset.id)
        return <li key={asset.id}><div><strong>{t(asset.name)}</strong><small>{t(kindLabel[asset.kind])}</small></div><span className={`pill ${status}`}>{t(statusLabel[status])}</span>{step && <button className="text-link" onClick={() => setMinute(step.end)}>{t("Torna operativo a")} {minutes(step.end)}</button>}</li>
      })}</ul>
    </div>
  </section>
}
