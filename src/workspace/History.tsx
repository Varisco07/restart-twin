import { useMemo, useState } from 'react'
import { Copy, Trash2 } from 'lucide-react'
import { decimal, euros, goals, minutes, planRun } from '../simulation/engine'
import { ReportButton, RunResult } from './RunResult'
import { invalidStorageMessage, readRuns, removeRun } from './storage'
import { Workspace } from './Workspace'

export default function History({ runId }: { runId?: string }) {
  const [{ items, invalid }, setHistory] = useState(() => readRuns())
  const [selected, setSelected] = useState<string[]>([])
  const [pending, setPending] = useState<string>()
  const [notice, setNotice] = useState('')
  const summaries = useMemo(() => items.map(item => ({ ...item, plan: planRun(item.input)[item.goal] })), [items])
  const active = items.find(item => item.id === runId)
  const compared = summaries.filter(item => selected.includes(item.id))
  function toggle(id: string) {
    setSelected(selected.includes(id) ? selected.filter(value => value !== id) : selected.length < 2 ? [...selected, id] : [selected[1], id])
  }
  function remove(id: string) {
    if (!removeRun(id)) return setNotice('Il browser non ha consentito l’eliminazione.')
    setHistory(readRuns())
    setSelected(selected.filter(value => value !== id))
    setPending(undefined)
    setNotice('Simulazione rimossa dallo storico.')
  }
  return <Workspace title={active?.input.factory.name ?? 'Storico delle simulazioni'} subtitle="I casi sono salvati solo in questo browser. Puoi riaprirli, confrontarli o scaricare il PDF.">
    {invalid && <p className="work-note" role="status">{invalidStorageMessage}</p>}
    {active ? <><div className="work-actions"><a className="button button-outline" href="#/storico">Torna allo storico</a><a className="button button-outline" href={`#/builder/${active.id}`}><Copy size={16}/> Modifica la configurazione</a></div><RunResult key={active.id} input={active.input} initialGoal={active.goal} runId={active.id}/></> :
      <>
        {notice && <p role="status">{notice}</p>}
        {runId && <p>Il caso richiesto non è disponibile in questo browser.</p>}
        {!items.length && <div className="panel work-panel"><h2>Il tuo storico è vuoto</h2><p>Fai una prova in Cartiera Aurora o crea una configurazione.</p><div className="work-actions"><a href="#/simulatore" className="button button-primary">Simula in Cartiera Aurora</a><a href="#/builder" className="button button-outline">Crea un’azienda</a></div></div>}
        {compared.length === 2 && <section className="panel work-panel"><h2>Confronto tra simulazioni</h2><p>Ogni colonna usa l’obiettivo e i parametri salvati per quel caso. Controlla l’unità di produzione prima di confrontare le quantità.</p>
          <table className="metric-table history-table"><thead><tr><th>Indicatore</th>{compared.map(item => <th key={item.id}>{item.input.factory.name}<small>{item.input.event.name}</small></th>)}</tr></thead><tbody>
            <tr><th scope="row">Obiettivo</th>{compared.map(item => <td key={item.id}>{goals[item.goal].label}</td>)}</tr>
            <tr><th scope="row">Prima ripartenza</th>{compared.map(item => <td key={item.id}>{item.plan.restart ? minutes(item.plan.restart) : 'Nessun fermo'}</td>)}</tr>
            <tr><th scope="row">Ripristino completo</th>{compared.map(item => <td key={item.id}>{minutes(item.plan.full)}</td>)}</tr>
            <tr><th scope="row">Produzione (12 h)</th>{compared.map(item => <td key={item.id}>{decimal(item.plan.output)} {item.input.factory.unit}</td>)}</tr>
            <tr><th scope="row">Valore produzione mancata</th>{compared.map(item => <td key={item.id}>{euros(item.plan.loss)}</td>)}</tr>
          </tbody></table></section>}
        {items.length > 0 && <p>Seleziona due casi per confrontarli.</p>}
        <div className="history-cases">{summaries.map(item => <article className="panel work-panel" key={item.id}>
          <div className="work-row"><div><h3>{item.input.factory.name}</h3><p>{item.input.event.name} · {goals[item.goal].label}</p><small>{new Intl.DateTimeFormat('it-IT', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(item.savedAt))}</small></div>
            <label className="check-inline"><input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggle(item.id)} aria-label={`Confronta ${item.input.factory.name}, ${item.input.event.name}, ${new Date(item.savedAt).toLocaleString('it-IT')}`}/> Confronta</label></div>
          <p>{minutes(item.plan.full)} al ripristino completo · {euros(item.plan.loss)} di produzione mancata stimata.</p>
          <div className="work-actions"><a className="button button-primary" href={`#/storico/${item.id}`}>Ripeti la simulazione</a><a className="button button-outline" href={`#/builder/${item.id}`}>Modifica configurazione</a><ReportButton input={item.input} goal={item.goal}/><button className="text-link" onClick={() => setPending(item.id)}><Trash2 size={16}/> Elimina</button></div>
          {pending === item.id && <div className="work-actions" role="group" aria-label="Conferma rimozione"><p>Eliminare questa simulazione dal browser?</p><button className="button button-outline" onClick={() => setPending(undefined)}>Annulla</button><button className="button button-outline" onClick={() => remove(item.id)}>Elimina simulazione</button></div>}
        </article>)}</div>
      </>}
  </Workspace>
}
