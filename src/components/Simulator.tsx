import { trackScenario } from './analytics'
import { useInterfaceLanguage } from './LanguageProvider'
import { ThemeToggle } from './ThemeToggle'
import { Activity, ArrowLeft, BookOpen, ChartNoAxesCombined, ChevronDown, Clock3, Factory, GitBranch, LayoutDashboard, Maximize, Minimize, Pause, Play, RotateCcw, Server, SlidersHorizontal, Zap } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { defaults, lines, scenarios, services } from '../simulation/data'
import type { ComponentId, Parameters, ScenarioId } from '../simulation/data'
import { goals, minutes, referencePlanLabel, planRun, rateAt, statusAt } from '../simulation/engine'
import type { Goal } from '../simulation/engine'
import { demoInput } from '../simulation/model'
import { GoalPicker, ReportButton } from '../workspace/RunResult'
import { ShareRun } from '../workspace/ShareRun'
import { saveDemoResult } from '../workspace/storage'
import '../workspace/workspace.css'
import { Brand } from './Brand'
import { FactoryMap, statusLabel } from './FactoryMap'
import { Comparison, ComparisonSummary } from './Comparison'
import { WhatIf } from './WhatIf'
import { GuidedTutorial } from '../learning/GuidedTutorial'
import { readProgress, saveProgress } from '../learning/progress'
import { tutorialCanAdvance, tutorialProgressKey, tutorialSteps } from '../learning/tutorial'
import './simulator.css'

const sideItems = [
  { id: 'panoramica', name: 'Panoramica', icon: LayoutDashboard },
  { id: 'confronto', name: 'Confronto', icon: ChartNoAxesCombined },
  { id: 'ripristino', name: 'Ripristino', icon: Clock3 },
  { id: 'what-if', name: 'What If', icon: SlidersHorizontal },
]

export default function Simulator({ guided }: { guided: boolean }) {
  const { language, t } = useInterfaceLanguage()
  const [picker, setPicker] = useState<ScenarioId>('datacenter')
  const [scenario, setScenario] = useState<ScenarioId>()
  const [parameters, setParameters] = useState<Parameters>(defaults)
  const [strategy, setStrategy] = useState<'optimized' | 'traditional'>('optimized')
  const [goal, setGoal] = useState<Goal>('economic')
  const [saveNotice, setSaveNotice] = useState('')
  const [minute, setMinute] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [component, setComponent] = useState<ComponentId>('line-a')
  const [connections, setConnections] = useState(false)
  const [inspect, setInspect] = useState(false)
  const [section, setSection] = useState('panoramica')
  const [fullscreen, setFullscreen] = useState(false)
  const [presentation, setPresentation] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const tutorialButton = useRef<HTMLButtonElement>(null)
  const [tutorialStep, setTutorialStep] = useState<number | undefined>(guided ? 0 : undefined)
  const [tutorialCompleted, setTutorialCompleted] = useState(() => readProgress(tutorialProgressKey, false, value => value === true))
  const [tutorialSimulated, setTutorialSimulated] = useState(false)
  const [tutorialCompared, setTutorialCompared] = useState(false)
  const runInput = useMemo(() => scenario ? demoInput(scenario, parameters) : undefined, [scenario, parameters])
  const plans = useMemo(() => runInput ? planRun(runInput) : undefined, [runInput])
  const compared = plans && { traditional: plans.traditional, optimized: plans[goal] }
  const plan = plans?.[strategy === 'optimized' ? goal : 'traditional']
  const end = plan?.full ?? 0
  const clock = Math.min(minute, end)
  const running = playing && clock < end
  const current = [...services, ...lines].find(item => item.id === component)!
  const event = scenarios.find(item => item.id === picker)!
  const activeScenario = scenarios.find(item => item.id === scenario)
  const currentStatus = statusAt(plan, component, clock)
  const status = !plan ? 'Operatività nominale' : clock >= end ? 'Ripristino completato' : clock > 0 ? 'Ripristino in corso' : 'Interruzione simulata'
  const lineStates = lines.map(line => ({ ...line, state: statusAt(plan, line.id, clock) }))
  const lineCount = lineStates.filter(line => line.state === 'online').length
  const producing = lineStates.filter(line => line.state === 'online').map(line => line.name)
  const stopped = lineStates.filter(line => line.state === 'offline').length
  const recovering = lines.length - lineCount - stopped
  const producingNames = new Intl.ListFormat(language).format(producing.map(tName => t(tName)))
  const waitingFor = current.dependencies
    .map(id => services.find(service => service.id === id))
    .flatMap(service => service && statusAt(plan, service.id, clock) !== 'online' ? [service.name] : [])
  const currentStep = plan?.steps.find(step => step.id === component)
  const affectedLines = lines.filter(line => line.id === component || line.dependencies.some(function dependsOn(id): boolean {
    return id === component || Boolean(services.find(service => service.id === id)?.dependencies.some(dependsOn))
  }))
  const inspectionStatus = currentStatus !== 'offline' ? statusLabel[currentStatus]
    : waitingFor.length ? 'Bloccato da una dipendenza' : currentStep ? 'In attesa di intervento' : statusLabel[currentStatus]
  const serviceCount = services.filter(service => statusAt(plan, service.id, clock) === 'online').length
  const kpis = [
    { title: 'Linee operative', value: `${lineCount} / 3`, icon: Factory },
    { title: 'Produzione istantanea', value: `${rateAt(plan, clock)} t/h`, icon: Activity },
    { title: 'Servizi disponibili', value: `${serviceCount} / 4`, icon: Server },
    { title: 'Tempo simulato', value: minutes(clock), icon: Clock3 },
  ]

  useEffect(() => {
    if (!running) return
    const pace = end / 62
    const timer = window.setInterval(() => {
      setMinute(previous => Math.min(end, previous + Math.max(1, Math.ceil(pace))))
    }, 145 / speed)
    return () => window.clearInterval(timer)
  }, [running, end, speed])

  useEffect(() => {
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === root.current)
    const exitPresentation = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPresentation(false)
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    document.addEventListener('keydown', exitPresentation)
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen)
      document.removeEventListener('keydown', exitPresentation)
    }
  }, [])

  const closeTutorial = useCallback(() => {
    if (location.hash === '#/simulatore/tutorial') history.replaceState(history.state, '', '#/simulatore')
    setTutorialStep(undefined)
    tutorialButton.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (tutorialStep === undefined) return
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      closeTutorial()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [tutorialStep, closeTutorial])

  function startTutorial() {
    setTutorialSimulated(false)
    setTutorialCompared(false)
    setTutorialStep(0)
  }

  function nextTutorialStep() {
    if (tutorialStep === undefined) return
    if (tutorialStep === tutorialSteps.length - 1) {
      saveProgress(tutorialProgressKey, true)
      setTutorialCompleted(true)
      closeTutorial()
      return
    }
    setTutorialStep(tutorialStep + 1)
  }

  function resetClock() {
    setMinute(0)
    setPlaying(false)
  }

  function reset() {
    if (tutorialStep !== undefined) setTutorialStep(0)
    setTutorialSimulated(false)
    setTutorialCompared(false)
    resetClock()
    setScenario(undefined)
    setPicker('datacenter')
    setParameters(defaults)
    setStrategy('optimized')
    setGoal('economic')
    setSaveNotice('')
    setComponent('line-a')
    setConnections(false)
    setInspect(false)
    jump('panoramica')
  }

  function selectScenario() {
    resetClock()
    setScenario(picker)
    trackScenario(picker)
    setSaveNotice('')
    if (tutorialStep !== undefined) {
      setTutorialSimulated(true)
      setTutorialCompared(false)
      if (tutorialSteps[tutorialStep].target === 'start') setTutorialStep(tutorialStep + 1)
    }
    const affected = lines.find(line => line.dependencies.some(id => (event.failed as readonly ComponentId[]).includes(id)))
    setComponent(affected?.id ?? event.failed[0])
    setInspect(false)
    setSection('panoramica')
    if (tutorialStep === undefined) window.requestAnimationFrame(() => jump('impatto'))
  }

  function togglePlayback() {
    if (clock >= end) setMinute(0)
    setPlaying(!running)
  }

  function seekPlayback(value: number) {
    setPlaying(false)
    setMinute(value)
  }

  function jump(id: string) {
    setSection(id === 'impatto' ? 'panoramica' : id)
    document.getElementById(id)?.scrollIntoView({ block: 'start' })
    document.getElementById(id)?.focus({ preventScroll: true })
  }

  function openComparison() {
    jump('confronto')
    if (tutorialStep !== undefined) {
      setTutorialCompared(true)
      if (tutorialSteps[tutorialStep].target === 'compare') setTutorialStep(tutorialStep + 1)
    }
  }

  async function toggleFullscreen() {
    if (fullscreen) {
      await document.exitFullscreen()
    } else if (presentation) {
      setPresentation(false)
    } else {
      try {
        await root.current?.requestFullscreen()
      } catch {
        setPresentation(true)
      }
    }
  }

  return <div ref={root} className={presentation ? 'sim-shell presentation-mode' : 'sim-shell'}>
    <a className="skip" href="#panoramica" onClick={event => { event.preventDefault(); jump('panoramica') }}>{t("Vai al simulatore")}</a>
    <aside className="sidebar">
      <Brand/>
      <nav aria-label={t("Navigazione simulatore")}>{sideItems.filter(item => plan || item.id === 'panoramica' || item.id === 'what-if').map(({ id, icon: Icon, name }) => <button key={id} className={section === id ? 'side-link selected' : 'side-link'} aria-current={section === id ? 'location' : undefined} onClick={() => jump(id)}><Icon size={18}/> {t(name)}</button>)}</nav>
      <a className="side-link side-home" href="#"><ArrowLeft size={17}/> {t('Sito istituzionale')}</a>
    </aside>
    <div className="sim-body">
      <header className="sim-header" lang={language}>
        <span className="sim-title">Restart Twin <span>/</span> {t('Simulatore')}</span>
        <span className="sr-only" role="status">{t(status)}</span>
        <button ref={tutorialButton} className="button button-outline tutorial-launch" onClick={startTutorial}><BookOpen size={15}/> Tutorial</button>
        <button className="icon-button reset-icon" aria-label={t('Riavvia simulazione')} title={t('Riavvia simulazione')} onClick={reset}><RotateCcw size={17}/></button>
        <button className="icon-button" aria-label={t(fullscreen || presentation ? 'Esci da schermo intero' : 'Schermo intero')} title={t('Modalità presentazione')} onClick={() => void toggleFullscreen()}>{fullscreen || presentation ? <Minimize size={17}/> : <Maximize size={17}/>}</button>
        <ThemeToggle language={language}/>
      </header>
      <main className="sim-content page-enter">
        <section id="panoramica" tabIndex={-1} className="overview">
          <div className="overview-heading">
            <div><h1>Cartiera Aurora</h1><p>{t('Prova un guasto su una fabbrica virtuale.')}</p><a className="text-link" href="#/officina">{t('Prova anche Officina Aurora')}</a></div>
          </div>
          <div className="control-grid">
            <article className="panel scenario-panel">
              <h2>{t('1. Scegli un guasto')}</h2>
              <label className="scenario-label" htmlFor="scenario">{t("Guasto simulato")}</label>
              <div className="select-wrap"><select data-tutorial="scenario" id="scenario" value={picker} onChange={event => setPicker(event.target.value as ScenarioId)}>
                {scenarios.map(item => <option key={item.id} value={item.id}>{t(item.name)}</option>)}
              </select><ChevronDown size={16} aria-hidden="true"/></div>
              <p className="scenario-note">{t(event.description)}</p>
              <button className={`button ${activeScenario?.id === picker ? 'button-outline' : 'button-primary'}`} data-tutorial="start" onClick={selectScenario}><Zap size={17}/> {t('Simula interruzione')}</button>
              <button className="text-link what-link" onClick={() => jump('what-if')}><SlidersHorizontal size={15}/> {t('Modifica i parametri')}</button>
            </article>
            <article className="panel map-panel" id="impatto" tabIndex={-1} aria-labelledby="impact-title" aria-describedby={activeScenario ? 'impact-lines' : undefined}>
              <div className="impact-head" data-tutorial="impact">
                <h2 id="impact-title">{t('2. Guarda cosa si ferma')}</h2>
                {!activeScenario && <p>{t("Prima del guasto, tutte le linee producono.")}</p>}
                {activeScenario && <><p>{t(activeScenario.name)}</p>
                  <p className="impact-summary">
                    <strong>{t(stopped === 0 ? 'Nessuna linea ferma.' : stopped === 1 ? '1 linea ferma.' : '{count} linee ferme.', { count: stopped })}</strong>{' '}
                    {recovering > 0 && <>{t(recovering === 1 ? '1 linea in ripristino.' : '{count} linee in ripristino.', { count: recovering })}{' '}</>}
                    {t(producing.length === 0 ? 'Nessuna linea produce.' : producing.length === lines.length ? 'Tutte le linee producono.' : producing.length === 1 ? '{lines} produce.' : '{lines} producono.', { lines: producingNames })}
                  </p>
                  <ul className="line-states" id="impact-lines" aria-label={t("Stato delle linee")}>{lineStates.map(({ id, name, state }) => <li key={id} className={state}>
                    <span>{t(name)}</span><strong>{t(state === 'online' ? 'Produce' : state === 'offline' ? 'Ferma' : 'In ripristino')}</strong>
                  </li>)}</ul>
                </>}
              </div>
              {activeScenario && <div className="impact-next"><button className="button button-primary" data-tutorial="compare" onClick={openComparison}>{t('Confronta le ripartenze')}</button></div>}
              <div className="map-stage"><FactoryMap plan={plan} minute={clock} selected={component} onSelect={id => { setComponent(id); setInspect(true) }} connections={connections}/></div>
              <div className="map-tools">
                <button className="text-link" aria-pressed={connections} onClick={() => setConnections(!connections)}><GitBranch size={15}/> {t('Dipendenze')}</button>
                {activeScenario && <button className="text-link" onClick={() => jump('ripristino')}><Clock3 size={15}/> {t('Segui il ripristino')}</button>}
              </div>
              {inspect && <div className="component-detail" aria-live="polite"><div><strong>{t(current.name)}</strong><span className={`pill ${currentStatus}`}>{t(inspectionStatus)}</span></div><small>{'product' in current ? `${t(current.product)} · ${t('Capacità')} ${current.rate} t/h` : t(current.description)}</small>{currentStep && <small>{t('Ritorno operativo previsto a {time}', { time: minutes(currentStep.end) })}</small>}{affectedLines.length > 0 && <small>{t('Linee collegate')} · {new Intl.ListFormat(language).format(affectedLines.map(line => t(line.name)))}</small>}{currentStatus === 'offline' && waitingFor.length > 0
                ? <small>{t("In attesa di")} <strong>{new Intl.ListFormat(language).format(waitingFor.map(name => t(name)))}</strong>.</small>
                : current.dependencies.length > 0 && <small>{t("Dipende da")} {current.dependencies.map(id => t(services.find(s => s.id === id)?.name ?? '').toLowerCase()).join(', ')}</small>}</div>}
            </article>
          </div>
          {activeScenario && <details className="sim-disclosure impact-indicators"><summary>{t('Indicatori della fabbrica')}</summary>
            <div className="stats-grid">{kpis.map(({ title, value, icon: Icon }) => <article className="panel stat" key={title}><span><Icon size={16}/> {t(title)}</span><strong>{value}</strong></article>)}</div>
          </details>}
        </section>
        {compared && runInput && <section id="confronto" tabIndex={-1} className="sim-section" aria-labelledby="comparison-title">
          <div className="sim-section-head"><h2 id="comparison-title">{t('3. Confronta le ripartenze')}</h2><p>{t("Stesso guasto e stesse risorse. I piani cambiano l’ordine degli interventi.")}</p></div>
          <ComparisonSummary key={`${scenario}-${goal}`} plans={compared} factory={runInput.factory}/>
          <div className="result-settings">
            <GoalPicker goal={goal} onChange={value => { resetClock(); setSaveNotice(''); setGoal(value); setStrategy('optimized') }}/>
            <div className="work-actions"><ReportButton input={runInput} goal={goal}/><ShareRun input={runInput} goal={goal}/>
              <button className="button button-outline" onClick={() => { const result = saveDemoResult(runInput, goal); setSaveNotice(result === 'saved' ? 'Risultato salvato nello storico.' : result === 'existing' ? 'Questo risultato è già nello storico.' : 'Salvataggio locale non disponibile.') }}>{t('Salva nello storico')}</button>
              <a className="button button-outline" href="#/storico">{t('Apri lo storico')}</a>
              {saveNotice && <p role="status">{t(saveNotice)}</p>}
            </div>
            <details className="sim-disclosure"><summary>{t('Tabella, grafico e metodo')}</summary>
              <Comparison plans={compared} goal={goal} factory={runInput.factory} compact/>
            </details>
          </div>
        </section>}
        {plan && (
          <section id="ripristino" tabIndex={-1} className="panel timeline-panel sim-section">
            <div className="timeline-head"><div><h2>{t("Timeline di ripristino")}</h2><p>{plan ? `${minutes(clock)} / ${minutes(end)} · ${t('Tempo simulato')}` : t('Avvia uno scenario per riprodurre il ritorno in funzione.')}</p></div>
              <div className="timeline-actions">
                <label>{t('Velocità di riproduzione')} <select value={speed} onChange={event => setSpeed(Number(event.target.value))}>
                  {[0.5, 1, 2].map(value => <option key={value} value={value}>{value}×</option>)}
                </select></label><label className="select-wrap"><span className="sr-only">{t("Strategia in riproduzione")}</span><select disabled={!plan} value={strategy} onChange={event => { resetClock(); setStrategy(event.target.value as 'optimized' | 'traditional') }}><option value="optimized">Restart Twin · {t(goals[goal].label)}</option><option value="traditional">{t(referencePlanLabel)}</option></select><ChevronDown size={15}/></label>
                <button className="button button-outline" disabled={!plan} onClick={togglePlayback}>{running ? <Pause size={16}/> : <Play size={16}/>} {t(running ? 'Pausa' : clock >= end && plan ? 'Ripeti' : 'Riproduci')}</button>
              </div>
            </div>
            <input className="time-slider" aria-label={t("Minuto della simulazione")} aria-valuetext={minutes(clock)} type="range" min="0" max={end || 1} value={clock} disabled={!plan} onChange={event => seekPlayback(Number(event.target.value))}/>
            {plan && <ol className="step-list">{[...plan.steps].sort((a, b) => a.end - b.end).map(step => {
              const id = step.id as ComponentId
              const state = statusAt(plan, id, clock)
              return <li key={step.id}><button className={state} title={t('Squadra {number} · da {start} a {end}', { number: step.team, start: minutes(step.start), end: minutes(step.end) })} onClick={() => { seekPlayback(step.end); setComponent(id); setInspect(true) }}><i/><span>{t(step.name)}<small>{minutes(step.end)}</small></span></button></li>
            })}</ol>}
          </section>
        )}
        <section id="what-if" tabIndex={-1} className="sim-section">
          <div className="sim-section-head"><h2>What If</h2><p>{t("Varia le ipotesi e osserva come cambiano i piani. Ogni modifica riporta la timeline all’inizio.")}</p></div>
          <WhatIf parameters={parameters} onChange={value => { resetClock(); setSaveNotice(''); setParameters(value) }}/>
        </section>
      </main>
    </div>
    {tutorialStep !== undefined && <GuidedTutorial
      key={tutorialStep}
      step={tutorialStep}
      canAdvance={tutorialCanAdvance(tutorialStep, tutorialSimulated, tutorialCompared)}
      previouslyCompleted={tutorialCompleted}
      impact={t('Linee che producono: {count} su {total}.', { count: lineCount, total: lines.length })}
      onBack={() => setTutorialStep(Math.max(0, tutorialStep - 1))}
      onNext={nextTutorialStep}
      onSkip={closeTutorial}
    />}
    <footer className="sim-footer"><span className="signal-dot"/> {t("Prototipo dimostrativo — ambiente simulato e dati sintetici.")}</footer>
  </div>
}
