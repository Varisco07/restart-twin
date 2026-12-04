import { useInterfaceLanguage } from '../components/LanguageProvider'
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
  const { t } = useInterfaceLanguage()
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
    {(invalid || source?.invalid) && <p className="work-note" role="status">{t(invalidStorageMessage)}</p>}
    <ol className="workspace-steps">{['Azienda', 'Componenti', 'Interruzione', 'Risultati'].map((label, index) => <li key={label} aria-current={index === step ? 'step' : undefined}><span>{index < step ? <Check size={15}/> : index + 1}</span>{t(label)}</li>)}</ol>
    <div className="panel work-panel builder-flow">
      <h2 tabIndex={-1} ref={ref}>{t(headings[step])}</h2>
      {step === 0 && <>
        <div className="template-grid">{templates.map(template => <button type="button" key={template.id} onClick={() => { setFactory(factoryFrom(template)); setActive(''); setFailed([]); go(1) }}><Box size={20}/><strong>{t(template.title)}</strong><small>{t(template.note)}</small></button>)}</div>
        {saved.length > 0 && <label>{t("Riapri azienda salvata")}<select value="" onChange={event => { const item = saved.find(value => value.id === event.target.value); if (item) { setFactory(item); setActive(''); setFailed([]); go(1) } }}><option value="">{t("Scegli una configurazione")}</option>{saved.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
        {previous.current && <button className="button button-primary" onClick={() => go(1)}>{t("Continua con la configurazione precedente")}</button>}
      </>}
      {step === 1 && <>
        <label>{t("Nome azienda")}<input maxLength={70} aria-invalid={!factory.name.trim()} aria-describedby={!factory.name.trim() ? "factory-name-error" : undefined} value={factory.name} onChange={event => setFactory({ ...factory, name: event.target.value })}/></label>
        {!factory.name.trim() && <p id="factory-name-error" className="work-note">{t("Inserisci un nome azienda tra 1 e 70 caratteri.")}</p>}
        <AssetEditor factory={factory} active={active} onActive={setActive} onChange={setFactory} onNotice={setNotice}/>
        <details className="sim-disclosure"><summary>{t("Impostazioni della fabbrica")}</summary>
          <div className="work-fields builder-options">
            <label>{t("Unità prodotta")}<input maxLength={14} value={factory.unit} onChange={event => setFactory({ ...factory, unit: event.target.value })}/></label>
            <label>{t("Valore in euro per unità")}<input type="number" min=".01" max="1000000" step="any" value={factory.euroPerUnit || ''} onChange={event => setFactory({ ...factory, euroPerUnit: Number(event.target.value) })}/></label>
            <label>{t("Squadre disponibili")}<select value={factory.teams} onChange={event => setFactory({ ...factory, teams: Number(event.target.value) })}>{[1, 2, 3].map(value => <option key={value}>{value}</option>)}</select></label>
          </div>
        </details>
        <p>{t("Salva configurazione conserva la fabbrica. Puoi salvare l’esito dopo la simulazione.")}</p>
        {problem && <p className="work-note">{t(problem)}</p>}
      </>}
      {step === 2 && <>
        <label>{t("Nome dell’interruzione")}<input value={eventName} maxLength={90} onChange={event => setEventName(event.target.value)}/></label>
        <fieldset className="work-checks" aria-describedby={notice && !failed.length ? "builder-notice" : undefined}><legend>{t("Seleziona ciò che diventa indisponibile")}</legend>{factory.assets.map(item => <label key={item.id}><input type="checkbox" checked={failed.includes(item.id)} onChange={event => setFailed(event.target.checked ? [...failed, item.id] : failed.filter(id => id !== item.id))}/>{item.name}</label>)}</fieldset>
        <details className="sim-disclosure"><summary>{t("Durata dell’interruzione")}</summary>
        <label>{t("Durata rispetto alle ipotesi iniziali (%)")}<input type="number" min="50" max="200" value={duration || ''} onChange={event => setDuration(Number(event.target.value))}/></label>
        </details>
        <p>{t("Restart Twin calcola quali linee risentono del fermo e in quale ordine possono ripartire.")}</p>
      </>}
      {step === 2 && <div className="work-note">
        <strong>{t('Riepilogo prima dell’avvio')}</strong>
        <p>{factory.name} · {factory.teams} {t('Squadre')} · {failed.length} {t('componenti')} · {duration}%</p>
      </div>}
      {notice && <p id="builder-notice" className="work-note" role="status">{t(notice)}</p>}
      {step > 0 && <div className="work-actions"><button className="button button-outline" onClick={() => go(step - 1)}>{t("Indietro")}</button>
        {step === 1 && <><button className="button button-outline" onClick={save}><Save size={17}/> {t("Salva configurazione")}</button><button className="button button-primary" onClick={() => problem ? setNotice(problem) : go(2)}>{t("Scegli l’interruzione")}</button></>}
        {step === 2 && <button className="button button-primary" onClick={launch}><Play size={17}/> {t("Simula la mia azienda")}</button>}
      </div>}
    </div>
    {step === 3 && result && <RunResult input={result}/>}
  </Workspace>
}
