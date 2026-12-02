import { useRef, useState } from 'react'
import { Box, Check, Play, Save } from 'lucide-react'
import { validateFactory, validateRun } from '../simulation/model'
import type { RunInput } from '../simulation/model'
import { AssetEditor } from './AssetEditor'
import { RunResult } from './RunResult'
import { invalidStorageMessage, readFactories, readRuns, recordId, saveFactory } from './storage'
import { factoryFrom, templates } from './templates'
import { Workspace } from './Workspace'

export default function Builder({ from }: { from?: string }) {
  const [source] = useState(() => from ? readRuns() : undefined)
  const previous = useRef(source?.items.find(item => item.id === from))
  const [factory, setFactory] = useState(() => previous.current ? { ...previous.current.input.factory, id: recordId() } : factoryFrom())
  const [{ items: saved, invalid }, setSaved] = useState(() => readFactories())
  const [step, setStep] = useState(0)
  const [active, setActive] = useState('')
  const [failed, setFailed] = useState<readonly string[]>(previous.current?.input.event.failed ?? [])
  const [eventName, setEventName] = useState(previous.current?.input.event.name ?? 'Interruzione simulata')
  const [duration, setDuration] = useState(previous.current?.input.durationPercent ?? 100)
  const [notice, setNotice] = useState('')
  const [result, setResult] = useState<RunInput>()
  const ref = useRef<HTMLHeadingElement>(null)
  const problem = validateFactory(factory)
  function go(value: number) {
    setStep(value)
    setNotice('')
    window.requestAnimationFrame(() => ref.current?.focus())
  }
  function save() {
    if (problem) return setNotice(problem)
    const success = saveFactory(factory)
    if (success) setSaved(readFactories())
    setNotice(success ? 'Configurazione salvata in questo browser.' : 'Salvataggio locale non disponibile.')
  }
  function launch() {
    const ids = failed.filter(id => factory.assets.some(item => item.id === id))
    const input = { factory, durationPercent: duration, event: { name: eventName.trim() || 'Interruzione simulata', failed: ids, description: `Il fermo interessa ${factory.assets.filter(item => ids.includes(item.id)).map(item => item.name).join(', ')}.` } }
    const error = validateRun(input)
    if (error) return setNotice(error)
    setResult(input)
    go(3)
  }
  const headings = ['Scegli un punto di partenza', 'Componi la tua azienda', 'Scegli cosa si ferma', 'Leggi i risultati']
  return <Workspace title="Factory Builder" subtitle="Crea un’azienda virtuale in tre passaggi. I dati restano in questo browser.">
    {(invalid || source?.invalid) && <p className="work-note" role="status">{invalidStorageMessage}</p>}
    <ol className="workspace-steps">{['Azienda', 'Componenti', 'Interruzione', 'Risultati'].map((label, index) => <li key={label} aria-current={index === step ? 'step' : undefined}><span>{index < step ? <Check size={15}/> : index + 1}</span>{label}</li>)}</ol>
    <div className="panel work-panel builder-flow">
      <h2 tabIndex={-1} ref={ref}>{headings[step]}</h2>
      {step === 0 && <>
        <div className="template-grid">{templates.map(template => <button type="button" key={template.id} onClick={() => { setFactory(factoryFrom(template)); setActive(''); setFailed([]); go(1) }}><Box size={20}/><strong>{template.title}</strong><small>{template.note}</small></button>)}</div>
        {saved.length > 0 && <label>Riapri azienda salvata<select value="" onChange={event => { const item = saved.find(value => value.id === event.target.value); if (item) { setFactory(item); setActive(''); setFailed([]); go(1) } }}><option value="">Scegli una configurazione</option>{saved.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
        {previous.current && <button className="button button-primary" onClick={() => go(1)}>Continua con la configurazione precedente</button>}
      </>}
      {step === 1 && <>
        <label>Nome azienda<input maxLength={70} value={factory.name} onChange={event => setFactory({ ...factory, name: event.target.value })}/></label>
        <AssetEditor factory={factory} active={active} onActive={setActive} onChange={setFactory} onNotice={setNotice}/>
        <details className="sim-disclosure"><summary>Impostazioni della fabbrica</summary>
          <div className="work-fields builder-options">
            <label>Unità prodotta<input maxLength={14} value={factory.unit} onChange={event => setFactory({ ...factory, unit: event.target.value })}/></label>
            <label>Valore in euro per unità<input type="number" min=".01" max="1000000" step="any" value={factory.euroPerUnit || ''} onChange={event => setFactory({ ...factory, euroPerUnit: Number(event.target.value) })}/></label>
            <label>Squadre disponibili<select value={factory.teams} onChange={event => setFactory({ ...factory, teams: Number(event.target.value) })}>{[1, 2, 3].map(value => <option key={value}>{value}</option>)}</select></label>
          </div>
        </details>
        <p>Salva configurazione conserva la fabbrica. Puoi salvare l’esito dopo la simulazione.</p>
        {problem && <p className="work-note">{problem}</p>}
      </>}
      {step === 2 && <>
        <label>Nome dell’interruzione<input value={eventName} maxLength={90} onChange={event => setEventName(event.target.value)}/></label>
        <fieldset className="work-checks"><legend>Seleziona ciò che diventa indisponibile</legend>{factory.assets.map(item => <label key={item.id}><input type="checkbox" checked={failed.includes(item.id)} onChange={event => setFailed(event.target.checked ? [...failed, item.id] : failed.filter(id => id !== item.id))}/>{item.name}</label>)}</fieldset>
        <details className="sim-disclosure"><summary>Durata dell’interruzione</summary>
        <label>Durata rispetto alle ipotesi iniziali (%)<input type="number" min="50" max="200" value={duration || ''} onChange={event => setDuration(Number(event.target.value))}/></label>
        </details>
        <p>Restart Twin calcola quali linee risentono del fermo e in quale ordine possono ripartire.</p>
      </>}
      {notice && <p className="work-note" role="status">{notice}</p>}
      {step > 0 && <div className="work-actions"><button className="button button-outline" onClick={() => go(step - 1)}>Indietro</button>
        {step === 1 && <><button className="button button-outline" onClick={save}><Save size={17}/> Salva configurazione</button><button className="button button-primary" onClick={() => problem ? setNotice(problem) : go(2)}>Scegli l’interruzione</button></>}
        {step === 2 && <button className="button button-primary" onClick={launch}><Play size={17}/> Simula la mia azienda</button>}
      </div>}
    </div>
    {step === 3 && result && <RunResult input={result}/>}
  </Workspace>
}
