import { useInterfaceLanguage } from './LanguageProvider'
import { useState } from 'react'
import { assetStatus, capacityAt, decimal, minutes, referencePlanLabel, selectedPlanLabel } from '../simulation/engine'
import type { Plan } from '../simulation/engine'
import type { Factory } from '../simulation/model'

const lineStatus = { online: 'Produce', offline: 'Ferma', recovery: 'In ripristino' } as const

export function RecoveryComparison({ reference, selected, factory }: { reference: Plan; selected: Plan; factory: Factory }) {
  const { t } = useInterfaceLanguage()
  const firstRestart = reference.restart && selected.restart ? Math.min(reference.restart, selected.restart) : reference.restart || selected.restart
  const full = Math.max(reference.full, selected.full)
  const [pickedMinute, setPickedMinute] = useState<number>()
  const minute = Math.min(pickedMinute ?? firstRestart, full)
  const lines = factory.assets.filter(asset => asset.kind === 'line')
  const differentLines = lines.filter(line => assetStatus(reference, line.id, minute, factory.assets) !== assetStatus(selected, line.id, minute, factory.assets))
  const checkpoints = [
    { title: 'Al guasto', minute: 0 },
    ...(firstRestart ? [{ title: 'Prima ripartenza', minute: firstRestart }] : []),
    { title: 'Ripristino completo', minute: full },
  ]

  return <section className="recovery-compare" aria-label={t("Quali linee producono a questo punto?")}>
    <h4>{t("Quali linee producono a questo punto?")}</h4>
    <label className="recovery-compare-clock">
      <span>{t("Tempo dal guasto")} <strong>{minutes(minute)}</strong></span>
      <input type="range" min={0} max={full} value={minute} aria-valuetext={minutes(minute)} onChange={event => setPickedMinute(Number(event.target.value))}/>
    </label>
    <div className="recovery-checkpoints">
      {checkpoints.map(point => <button key={point.title} type="button" className="button button-outline" aria-pressed={minute === point.minute} onClick={() => setPickedMinute(point.minute)}>{t(point.title)}</button>)}
    </div>
    <div className="recovery-plans">
      {[{ name: referencePlanLabel, plan: reference }, { name: selectedPlanLabel, plan: selected }].map(({ name, plan }) =>
        <section className="recovery-plan" key={name} aria-label={name}>
          <h5>{t(name)}</h5>
          <p><strong>{decimal(capacityAt(plan, minute, factory.assets))}</strong> {factory.unit}/h</p>
          <ul>{lines.map(line => {
            const status = assetStatus(plan, line.id, minute, factory.assets)
            return <li key={line.id} className={differentLines.includes(line) ? 'recovery-difference' : undefined}><span>{t(line.name)}</span><span className={`pill ${status}`}>{t(lineStatus[status])}</span></li>
          })}</ul>
        </section>)}
    </div>
  </section>
}
