import { useInterfaceLanguage } from '../components/LanguageProvider'
import { useMemo, useState } from 'react'
import { Copy, Trash2 } from 'lucide-react'
import { decimal, euros, goals, minutes, planRun } from '../simulation/engine'
import { ReportButton, RunResult } from './RunResult'
import { exportHistory, importHistory, invalidStorageMessage, maxBackupBytes, readRuns, removeRun } from './storage'
import { Workspace } from './Workspace'

export default function History({ runId }: { runId?: string }) {
  const { language, t } = useInterfaceLanguage()
  const [{ items, invalid }, setHistory] = useState(() => readRuns())
  const [selected, setSelected] = useState<string[]>([])
  const [pending, setPending] = useState<string>()
  const [notice, setNotice] = useState('')
  const summaries = useMemo(() => items.map(item => ({ ...item, plan: planRun(item.input)[item.goal] })), [items])
  const active = items.find(item => item.id === runId)
  const compared = summaries.filter(item => selected.includes(item.id))
  function toggle(id: string) {
    setSelected(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id])
  }

  function downloadHistory() {
    const url = URL.createObjectURL(new Blob([exportHistory()], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'Restart-Twin-storico.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function restore(file: File) {
    if (file.size > maxBackupBytes) return setNotice('Il file supera il limite di 2 MB.')
    try {
      const result = importHistory(await file.text())
      if (result.error) return setNotice(result.error)
      setHistory(readRuns())
      setNotice(t('Simulazioni aggiunte: {count}.', { count: result.added ?? 0 }))
    } catch {
      setNotice('Non è stato possibile leggere il file.')
    }
  }
  function remove(id: string) {
    if (!removeRun(id)) return setNotice('Il browser non ha consentito l’eliminazione.')
    setHistory(readRuns())
    setSelected(selected.filter(value => value !== id))
    setPending(undefined)
    setNotice('Simulazione rimossa dallo storico.')
  }
  return <Workspace title={active?.input.factory.name ?? 'Storico delle simulazioni'} subtitle="I casi sono salvati solo in questo browser. Puoi riaprirli, confrontarli o scaricare il PDF.">
    {invalid && <p className="work-note" role="status">{t(invalidStorageMessage)}</p>}
    {active ? <><div className="work-actions"><a className="button button-outline" href="#/storico">{t('Torna allo storico')}</a><a className="button button-outline" href={`#/builder/${active.id}`}><Copy size={16}/> {t("Modifica la configurazione")}</a></div><RunResult key={active.id} input={active.input} initialGoal={active.goal} runId={active.id}/></> :
      <>
        {notice && <p role="status">{t(notice)}</p>}
        {runId && <p role="alert">{t("Il caso richiesto non è disponibile in questo browser.")}</p>}
        <div className="work-actions">
          <button className="button button-outline" disabled={!items.length} onClick={downloadHistory}>{t('Esporta storico JSON')}</button>
          <label>{t('Importa storico JSON')} <input type="file" accept=".json,application/json" onChange={event => {
            const file = event.currentTarget.files?.[0]
            event.currentTarget.value = ''
            if (file) void restore(file)
          }}/></label>
        </div>
        {!items.length && <div className="panel work-panel"><h2>{t('Il tuo storico è vuoto')}</h2><p>{t('Fai una prova in Cartiera Aurora o crea una configurazione.')}</p><div className="work-actions"><a href="#/simulatore" className="button button-primary">{t('Simula in Cartiera Aurora')}</a><a href="#/builder" className="button button-outline">{t('Crea un’azienda')}</a></div></div>}
        {compared.length >= 2 && <section className="panel work-panel"><h2>{t('Confronto tra simulazioni')}</h2><p>{t("Ogni colonna usa l’obiettivo e i parametri salvati per quel caso. Controlla l’unità di produzione prima di confrontare le quantità.")}</p>
          <div className="history-comparison" tabIndex={0} role="region" aria-label={t("Tabella di confronto")}><table className="metric-table history-table"><thead><tr><th>{t("Indicatore")}</th>{compared.map(item => <th key={item.id}>{item.input.factory.name}<small>{t(item.input.event.name)}</small></th>)}</tr></thead><tbody>
            <tr><th scope="row">{t("Obiettivo")}</th>{compared.map(item => <td key={item.id}>{t(goals[item.goal].label)}</td>)}</tr>
            <tr><th scope="row">{t("Prima ripartenza")}</th>{compared.map(item => <td key={item.id}>{item.plan.restart ? minutes(item.plan.restart) : t('Nessun fermo')}</td>)}</tr>
            <tr><th scope="row">{t("Ripristino completo")}</th>{compared.map(item => <td key={item.id}>{minutes(item.plan.full)}</td>)}</tr>
            <tr><th scope="row">{t("Produzione (12 h)")}</th>{compared.map(item => <td key={item.id}>{decimal(item.plan.output)} {t(item.input.factory.unit)}</td>)}</tr>
            <tr><th scope="row">{t("Valore produzione mancata")}</th>{compared.map(item => <td key={item.id}>{euros(item.plan.loss)}</td>)}</tr>
          </tbody></table></div></section>}
        {items.length > 0 && <p>{t('Seleziona almeno due casi per confrontarli.')}</p>}
        <div className="history-cases">{summaries.map(item => <article className="panel work-panel" key={item.id}>
          <div className="work-row"><div><h3>{item.input.factory.name}</h3><p>{t(item.input.event.name)} · {t(goals[item.goal].label)}</p><small>{new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(item.savedAt))}</small></div>
            <label className="check-inline"><input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggle(item.id)} aria-label={`${t('Confronta')} ${item.input.factory.name}, ${t(item.input.event.name)}, ${new Date(item.savedAt).toLocaleString(language)}`}/> {t("Confronta")}</label></div>
          <p>{t('{time} al ripristino completo · {loss} di produzione mancata stimata.', { time: minutes(item.plan.full), loss: euros(item.plan.loss) })}</p>
          <div className="work-actions"><a className="button button-primary" href={`#/storico/${item.id}`}>{t("Ripeti la simulazione")}</a><a className="button button-outline" href={`#/builder/${item.id}`}>{t("Modifica configurazione")}</a><ReportButton input={item.input} goal={item.goal}/><button className="text-link" onClick={() => setPending(item.id)}><Trash2 size={16}/> {t("Elimina")}</button></div>
          {pending === item.id && <div className="work-actions" role="group" aria-label={t("Conferma rimozione")}><p>{t("Eliminare questa simulazione dal browser?")}</p><button className="button button-outline" onClick={() => setPending(undefined)}>{t("Annulla")}</button><button className="button button-outline" onClick={() => remove(item.id)}>{t("Elimina simulazione")}</button></div>}
        </article>)}</div>
      </>}
  </Workspace>
}
