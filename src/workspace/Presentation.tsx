import { useInterfaceLanguage } from '../components/LanguageProvider'
import { AuroraImage } from '../components/AuroraImage'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { BookOpen, Boxes, CirclePlay, Maximize, RotateCcw } from 'lucide-react'
import { ComparisonSummary } from '../components/Comparison'
import { FactoryMap } from '../components/FactoryMap'
import { euros, goals, minutes, planRun, rateAt } from '../simulation/engine'
import type { ComponentId } from '../simulation/data'
import { demoInput } from '../simulation/model'
import { ReportButton } from './RunResult'
import { templates } from './templates'
import { Workspace } from './Workspace'

const agenda = ['Il problema', 'La cartiera', 'Il fermo', 'Quale linea riparte prima?', 'Valore economico', 'Factory Builder', 'Academy', 'Roadmap']
const input = demoInput('datacenter')

export default function Presentation({ slide }: { slide?: string }) {
  const { t } = useInterfaceLanguage()
  const stage = Math.min(7, Math.max(0, Math.floor(Number(slide) || 1) - 1))
  const [applied, setApplied] = useState(stage > 2)
  const [selected, setSelected] = useState<ComponentId>('line-a')
  const plans = useMemo(() => planRun(input), [])
  const plan = plans.economic

  const restart = useCallback(() => {
    setApplied(false)
    setSelected('line-a')
    location.hash = '/presentazione'
  }, [])

  const [fullscreenNotice, setFullscreenNotice] = useState('')
  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      setFullscreenNotice('')
    } catch {
      setFullscreenNotice('Schermo intero non disponibile in questo browser.')
    }
  }, [])

  const canAdvance = stage < agenda.length - 1 && (stage !== 2 || applied)
  useEffect(() => {
    function shortcuts(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return
      if (event.key === 'ArrowLeft' && stage > 0) {
        event.preventDefault()
        location.hash = `/presentazione/${stage}`
      } else if (event.key === 'ArrowRight' && canAdvance) {
        event.preventDefault()
        location.hash = `/presentazione/${stage + 2}`
      } else if (event.key.toLowerCase() === 'f' && !event.repeat) {
        void toggleFullscreen()
      } else if (event.key === 'Escape' && document.fullscreenElement) {
        void toggleFullscreen()
      }
    }
    window.addEventListener('keydown', shortcuts)
    return () => window.removeEventListener('keydown', shortcuts)
  }, [stage, canAdvance, toggleFullscreen])

  return <Workspace title="Presentazione Innovation Week" subtitle="Una dimostrazione guidata di 3–5 minuti con uno scenario sintetico ripetibile.">
    <ol className="workspace-steps presentation-steps">{agenda.map((label, index) => <li key={label} aria-current={index === stage ? 'step' : undefined}><span>{index + 1}</span>{t(label)}</li>)}</ol>
    <section className={`panel work-panel presentation-card${stage === 3 ? ' presentation-comparison' : ''}`}>
      <div className="work-row"><h2>{t(agenda[stage])}</h2><button className="button button-outline" onClick={restart}><RotateCcw size={16}/> {t("Ripristina demo")}</button><button className="button button-outline" onClick={() => void toggleFullscreen()}><Maximize size={16}/> {t("Schermo intero")}</button></div>
      <p>{t("Frecce per cambiare passo · F per lo schermo intero · Esc per uscirne.")}</p>
      {fullscreenNotice && <p role="status">{t(fullscreenNotice)}</p>}
      {stage === 0 && <div className="presentation-cover"><div><h3>{t("Quando si ferma una linea, cosa fai ripartire per prima?")}</h3><p>{t("Una fabbrica ferma produce meno. Restart Twin confronta due ordini di intervento per capire quando può tornare a produrre e quanto cambia il valore stimato della produzione mancata.")}</p></div><AuroraImage alt={t("Render della Cartiera Aurora")}/></div>}
      {(stage === 1 || stage === 2) && <><p>{t(stage === 1 ? 'Cartiera Aurora è un’azienda fittizia con tre linee e quattro servizi. La capacità normale è di 25 tonnellate ogni ora.' : input.event.description)}</p>
        {stage === 2 && <div className="work-actions"><button className="button button-primary" onClick={() => setApplied(true)}><CirclePlay size={17}/> {t("Simula interruzione")}</button>{applied && <p role="status">{t('A e B ferme. La Linea C continua a produrre {rate} t/h.', { rate: rateAt(plan, 0) })}</p>}</div>}
        <div className="map-stage presentation-map"><FactoryMap plan={stage === 2 && applied ? plan : undefined} minute={0} selected={selected} onSelect={setSelected} connections/></div></>}
      {stage === 3 && <ComparisonSummary plans={{ traditional: plans.traditional, optimized: plan }} factory={input.factory}/>}
      {stage === 4 && <div className="presentation-economics"><strong>{euros(plans.traditional.loss - plan.loss)}</strong><p>{t('di produzione mancata stimata in meno con l’obiettivo «{goal}». La prima linea riparte a {restart}. Il ripristino completo avviene a {full} per entrambi i piani.', { goal: t(goals.economic.label), restart: minutes(plan.restart), full: minutes(plan.full) })}</p><p>{t("La differenza si riferisce a dati sintetici e al valore della produzione nelle prime 12 ore. Profitto e danno effettivo richiedono altre informazioni.")}</p><ReportButton input={input} goal="economic"/></div>}
      {stage === 5 && <><p>{t("Factory Builder permette di scegliere un modello, aggiungere macchinari e servizi, definire cosa deve ripartire prima e lanciare una simulazione.")}</p><ul className="presentation-list">{templates.slice(0, 3).map(item => <li key={item.id}><strong>{t(item.title)}</strong><span>{t(item.note)}</span></li>)}</ul><div className="work-actions"><a href="#/builder" className="button button-outline"><Boxes size={17}/> {t("Apri Factory Builder")}</a></div></>}
      {stage === 6 && <><p>{t("Con l’Academy si impara a leggere le dipendenze senza conoscenze tecniche. In Challenge Mode si sceglie l’ordine degli interventi e si vede l’effetto sulle linee.")}</p><div className="work-actions"><a href="#/academy/cartiera-aurora" className="button button-outline"><BookOpen size={17}/> {t("Esplora la cartiera")}</a><a href="#/challenge" className="button button-outline">{t("Apri Challenge Mode")}</a></div></>}
      {stage === 7 && <ul className="presentation-list"><li><strong>{t("Fase 1")}</strong><span>{t("Simulatore, confronto, What If e Academy.")}</span></li><li><strong>{t("Fase 2 · Innovation Week")}</strong><span>{t("Factory Builder, obiettivi selezionabili, report, Challenge e storico.")}</span></li><li><strong>{t("Fase 3 · Gennaio/febbraio 2027")}</strong><span>{t("Valutazione di IA per interpretare i risultati e assistere le decisioni, con verifica di possibili integrazioni reali.")}</span></li></ul>}
      <nav className="work-actions presentation-nav" aria-label={t("Passi della presentazione")}>
        {stage > 0 && <a className="button button-outline" href={`#/presentazione/${stage}`}>{t("Indietro")}</a>}
        {stage === 2 && !applied ? <span>{t("Avvia l’interruzione per proseguire.")}</span> : stage < 7 ? <a className="button button-primary" href={`#/presentazione/${stage + 2}`}>{t("Continua")}</a> : <a className="button button-primary" href="#/simulatore">{t("Prova la control room")}</a>}
      </nav>
    </section>
  </Workspace>
}
