import { RotateCcw } from 'lucide-react'
import { defaults, lines } from '../simulation/data'
import type { Parameters, Priority } from '../simulation/data'
import { euros } from '../simulation/engine'

export function WhatIf({ parameters, onChange }: { parameters: Parameters; onChange: (value: Parameters) => void }) {
  return <div className="panel what-if">
    <div className="what-controls">
      <label><span><span id="duration-name">Durata degli interventi</span><output aria-hidden="true">{parameters.durationPercent}%</output></span>
        <input type="range" aria-labelledby="duration-name" aria-valuetext={`${parameters.durationPercent}%`} min="50" max="200" step="5" value={parameters.durationPercent} onChange={event => onChange({ ...parameters, durationPercent: Number(event.target.value) })}/>
      </label>
      <label><span><span id="value-name">Valore della produzione</span><output aria-hidden="true">{euros(parameters.euroPerTon)} / t</output></span>
        <input type="range" aria-labelledby="value-name" aria-valuetext={`${euros(parameters.euroPerTon)} per tonnellata`} min="100" max="1500" step="10" value={parameters.euroPerTon} onChange={event => onChange({ ...parameters, euroPerTon: Number(event.target.value) })}/>
      </label>
      <label><span><span id="teams-name">Squadre di ripristino</span><output aria-hidden="true">{parameters.teams}</output></span>
        <input type="range" aria-labelledby="teams-name" min="1" max="3" value={parameters.teams} onChange={event => onChange({ ...parameters, teams: Number(event.target.value) })}/>
      </label>
    </div>
    <div className="priority-controls">
      <h3>Priorità produttive</h3>
      {lines.map(line => <label key={line.id}><span>{line.name} <small>{line.product}</small></span>
        <select value={parameters.priorities[line.id]} onChange={event => onChange({ ...parameters, priorities: { ...parameters.priorities, [line.id]: Number(event.target.value) as Priority } })}>
          <option value="1">Bassa</option><option value="2">Media</option><option value="3">Alta</option>
        </select>
      </label>)}
      <button className="button button-outline" onClick={() => onChange(defaults)}><RotateCcw size={15}/> Ripristina parametri</button>
    </div>
  </div>
}
