import { useInterfaceLanguage } from './LanguageProvider'
import { RotateCcw } from 'lucide-react'
import { defaults, lines } from '../simulation/data'
import type { Parameters, Priority } from '../simulation/data'
import { euros } from '../simulation/engine'

export function WhatIf({ parameters, onChange }: { parameters: Parameters; onChange: (value: Parameters) => void }) {
  const { t } = useInterfaceLanguage()
  return <div className="panel what-if">
    <div className="what-controls">
      <label><span><span id="duration-name">{t("Durata degli interventi")}</span><output aria-hidden="true">{parameters.durationPercent}%</output></span>
        <input type="range" aria-labelledby="duration-name" aria-valuetext={`${parameters.durationPercent}%`} min="50" max="200" step="5" value={parameters.durationPercent} onChange={event => onChange({ ...parameters, durationPercent: Number(event.target.value) })}/>
      </label>
      <label><span><span id="value-name">{t("Valore della produzione")}</span><output aria-hidden="true">{euros(parameters.euroPerTon)} / t</output></span>
        <input type="range" aria-labelledby="value-name" aria-valuetext={`${euros(parameters.euroPerTon)} per tonnellata`} min="100" max="1500" step="10" value={parameters.euroPerTon} onChange={event => onChange({ ...parameters, euroPerTon: Number(event.target.value) })}/>
      </label>
      <label><span><span id="teams-name">{t("Squadre di ripristino")}</span><output aria-hidden="true">{parameters.teams}</output></span>
        <input type="range" aria-labelledby="teams-name" min="1" max="3" value={parameters.teams} onChange={event => onChange({ ...parameters, teams: Number(event.target.value) })}/>
      </label>
    </div>
    <div className="priority-controls">
      <h3>{t("Priorità produttive")}</h3>
      {lines.map(line => <label key={line.id}><span>{t(line.name)} <small>{t(line.product)}</small></span>
        <select value={parameters.priorities[line.id]} onChange={event => onChange({ ...parameters, priorities: { ...parameters.priorities, [line.id]: Number(event.target.value) as Priority } })}>
          <option value="1">{t("Bassa")}</option><option value="2">{t("Media")}</option><option value="3">{t("Alta")}</option>
        </select>
      </label>)}
      <button className="button button-outline" onClick={() => onChange(defaults)}><RotateCcw size={15}/> {t("Ripristina parametri")}</button>
    </div>
  </div>
}
