import { useInterfaceLanguage } from '../components/LanguageProvider'
import { AuroraImage } from '../components/AuroraImage'
import { Activity, Box, Cpu, Factory, Layers3, Network, Play, RotateCcw, Workflow } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Comparison } from '../components/Comparison'
import { FactoryMap, statusLabel } from '../components/FactoryMap'
import { GoalPicker } from '../workspace/RunResult'
import '../workspace/workspace.css'
import { defaults, factoryRate, lines, scenarios, services } from '../simulation/data'
import type { ComponentId, ScenarioId, ServiceId } from '../simulation/data'
import { minutes, planRun, rateAt, referencePlanLabel, evaluatedPlanDescription } from '../simulation/engine'
import type { Goal } from '../simulation/engine'
import { demoInput } from '../simulation/model'

export function Discovery() {
  const { t } = useInterfaceLanguage()
  const [restored, setRestored] = useState(false)
  return <div className="academy-split">
    <div className="lesson-copy">
      <p>{t("Restart Twin nasce durante l’Innovation Week per aiutare i team IT, i responsabili di stabilimento e chi pianifica la continuità operativa a valutare come far ripartire la produzione dopo un’interruzione.")}</p>
      <p>{t("Se il server degli ordini torna disponibile, sulla Linea A resta comunque da completare l’avvio dell’impianto. Pianificare questi passaggi insieme aiuta a capire quali linee possono ripartire prima.")}</p>
      <p>{t("Il progetto è destinato alla presentazione a WeAreProject. Un possibile sviluppo commerciale sarebbe affiancare i servizi di infrastruttura e cybersecurity con esercitazioni di ripresa produttiva.")}</p>
    </div>
    <div className="academy-panel lab">
      <h3><Workflow size={20}/> {t("Dal servizio alla linea")}</h3>
      <div className="lab-row"><Cpu size={19}/><strong>{t("Server di fabbrica")}</strong><span className="pill online">{t("Operativo")}</span></div>
      <div className="lab-row"><Factory size={19}/><strong>{t("Linea A")}</strong><span className={`pill ${restored ? 'online' : 'recovery'}`}>{t(restored ? 'Operativa' : 'In avvio')}</span></div>
      <p aria-live="polite">{restored ? t('Concluso l’avvio, la linea torna a produrre alla capacità di {rate} t/h.', { rate: lines[0].rate }) : t('Con i servizi disponibili, l’avvio della linea richiede ancora {time} nel modello.', { time: minutes(lines[0].duration) })}</p>
      <button className="button button-outline" onClick={() => setRestored(!restored)}>{restored ? <RotateCcw size={16}/> : <Play size={16}/>} {t(restored ? 'Rivedi l’avvio' : 'Completa l’avvio della linea')}</button>
    </div>
  </div>
}

const dependencyIcons = { network: Network, storage: Layers3, servers: Cpu, backup: Layers3 } satisfies Record<ServiceId, typeof Network>

export function DigitalTwin() {
  const { t } = useInterfaceLanguage()
  const [digital, setDigital] = useState(false)
  return <div className="twin-exercise">
    <div className="segmented" role="group" aria-label={t("Rappresentazione della Cartiera Aurora")}>
      <button aria-pressed={!digital} onClick={() => setDigital(false)}><Factory size={17}/> {t("Fabbrica immaginaria")}</button>
      <button aria-pressed={digital} onClick={() => setDigital(true)}><Box size={17}/> {t("Modello digitale")}</button>
    </div>
    <figure className="twin-figure">
      <div className="twin-picture" key={String(digital)}>{digital
        ? <div className="twin-graph" aria-label={t("Dipendenze della Linea A")}>{lines[0].dependencies.map(id => {
          const Icon = dependencyIcons[id]
          return <span key={id}><Icon size={21}/>{t(services.find(service => service.id === id)?.name ?? '')}</span>
        })}<span><Factory size={21}/>{t(lines[0].name)}</span></div>
        : <AuroraImage alt={t("Render illustrativo della fabbrica immaginaria e delle linee produttive")}/>}</div>
      <figcaption><strong>{t(digital ? 'Il modello esplicita le dipendenze' : 'In fabbrica si lavora la materia')}</strong><p>{t(digital ? 'Per produrre, la Linea A richiede rete, archiviazione e server. Il modello registra questi collegamenti e permette di sperimentare cosa succede se un servizio manca.' : 'Le macchine trasformano materia prima in bobine. Sistemi informatici e operatori coordinano ordini, ricette e lavorazioni.')}</p></figcaption>
    </figure>
    <p>{t("In ambito industriale un gemello digitale aiuta a studiare il comportamento di un impianto e può essere aggiornato con misure reali. Restart Twin usa lo stesso principio per rappresentare le dipendenze. Nella demo, capacità, tempi e stati sono sintetici e vengono elaborati nel browser.")}</p>
  </div>
}

export function FactoryExplorer() {
  const { t } = useInterfaceLanguage()
  const [selected, setSelected] = useState<ComponentId>('line-a')
  const component = [...lines, ...services].find(item => item.id === selected)!
  return <>
    <p className="lesson-lead">{t("Aurora è una cartiera immaginaria dedicata al cartone riciclato. La tipologia industriale prende spunto dal caso pubblico Mondi di Duino. Macchinari, capacità, dati e infrastrutture del modello sono inventati per la dimostrazione.")}</p>
    <div className="factory-explorer academy-panel">
      <div className="map-stage"><FactoryMap minute={0} selected={selected} onSelect={setSelected} connections/></div>
      <div className="explorer-info">
        <label htmlFor="academy-component">{t("Componente da esplorare")}</label><select id="academy-component" value={selected} onChange={event => setSelected(event.target.value as ComponentId)}>{[...lines, ...services].map(item => <option key={item.id} value={item.id}>{t(item.name)}</option>)}</select>
        <div aria-live="polite"><h3>{t(component.name)}</h3><p>{'product' in component ? `${t(component.product)} · ${component.rate} t/h` : t(component.description)}</p>
        {component.dependencies.length > 0 && <p><strong>{t("Dipende da")}</strong> {component.dependencies.map(id => t(services.find(service => service.id === id)?.name ?? '').toLowerCase()).join(', ')}.</p>}
        {'product' in component && <p>{t('Una volta disponibili tutti i servizi richiesti, la linea ha bisogno di {time} per riprendere la produzione con i parametri iniziali.', { time: minutes(component.duration) })}</p>}</div>
      </div>
    </div>
    <p>{t("Il data center è il raggruppamento logico di server, archiviazione e backup nello scenario di fermo. ERP, MES e PLC sono concetti industriali descritti nel glossario interno. Nel modellino la gestione di lotti e ordini è rappresentata dal servizio server.")}</p>
  </>
}

const stages = ['Fabbrica operativa', 'Interruzione sintetica', 'Impatto produttivo', 'Strategie di ripresa', 'Ripristino simulato']

export function InterruptionStory() {
  const { t } = useInterfaceLanguage()
  const plans = useMemo(() => planRun(demoInput('datacenter')), [])
  const [stage, setStage] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [component, setComponent] = useState<ComponentId>('line-a')
  const running = playing && stage < stages.length - 1
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => setStage(value => value + 1), 2400)
    return () => window.clearTimeout(timer)
  }, [running, stage])
  const plan = stage ? plans.economic : undefined
  const minute = stage === 4 ? plans.economic.full : 0
  const details = [
    t('Le tre linee sono disponibili. La capacità complessiva è {rate} t/h.', { rate: factoryRate }),
    t('I servizi della sala server diventano indisponibili. La rete interna resta operativa.'),
    t('A e B si fermano, mentre la Linea C mantiene {rate} t/h in questa fase.', { rate: rateAt(plan, minute) }),
    t('Con le ipotesi iniziali, la prima linea riparte dopo {optimized} con Restart Twin e {baseline} con «{name}».', { optimized: minutes(plans.economic.restart), baseline: minutes(plans.traditional.restart), name: t(referencePlanLabel) }),
    t('Dopo {time} tutti i componenti sono operativi.', { time: minutes(plans.economic.full) }),
  ]
  return <div className="academy-panel story">
    <div className="story-steps" role="group" aria-label={t("Fasi dell’interruzione")}>{stages.map((name, index) => <button key={name} aria-pressed={stage === index} onClick={() => { setPlaying(false); setStage(index) }}><span>{index + 1}</span>{t(name)}</button>)}</div>
    <div className="map-stage"><FactoryMap plan={plan} minute={minute} selected={component} onSelect={setComponent} connections/></div>
    <div className="story-caption"><div><h3>{t(stages[stage])}</h3><p>{details[stage]}</p></div><button className="button button-outline" onClick={() => { if (stage === stages.length - 1) setStage(0); setPlaying(!running) }}><Play size={16}/> {t(running ? 'Pausa' : stage === stages.length - 1 ? 'Rivedi la sequenza' : 'Riproduci la sequenza')}</button></div>
  </div>
}

export function StrategyExercise() {
  const { t } = useInterfaceLanguage()
  const [scenario, setScenario] = useState<ScenarioId>('datacenter')
  const [teams, setTeams] = useState(defaults.teams)
  const [goal, setGoal] = useState<Goal>('economic')
  const plans = useMemo(() => planRun(demoInput(scenario, { ...defaults, teams })), [scenario, teams])
  return <>
    <p className="lesson-lead">{t('Per ogni scenario il motore ricava gli interventi dalle dipendenze della cartiera. Il piano «{plan}» dà precedenza ai servizi disponibili per il ripristino.', { plan: t(referencePlanLabel) })} {t(evaluatedPlanDescription)} {t("Puoi dare priorità al valore della produzione, alla prima ripartenza o a un equilibrio fra i due.")}</p>
    <div className="academy-panel strategy-filters">
      <label>Scenario<select value={scenario} onChange={event => setScenario(event.target.value as ScenarioId)}>{scenarios.map(item => <option key={item.id} value={item.id}>{t(item.name)}</option>)}</select></label>
      <label>{t("Squadre")}<select value={teams} onChange={event => setTeams(Number(event.target.value))}>{[1, 2, 3].map(value => <option key={value} value={value}>{value}</option>)}</select></label>
    </div>
    <GoalPicker goal={goal} onChange={setGoal}/><Comparison plans={{ traditional: plans.traditional, optimized: plans[goal] }} goal={goal}/>
    <p>{t('La perdita stimata converte le tonnellate mancate in euro nelle prime 12 ore. Prova {scenario} per vedere un caso con risultati uguali. Il motore usa la ricerca matematica di sequenze. L’IA è prevista per sviluppi futuri.', { scenario: t('Backup indisponibile') })}</p>
  </>
}

export function Preparation() {
  const { t } = useInterfaceLanguage()
  return <div className="academy-split preparation">
    <ol className="prep-list">
      <li><strong>{t("Imposta l’evento")}</strong><p>{t('Scegli un’opzione in {field} e premi {action}.', { field: t('Guasto simulato'), action: t('Simula interruzione') })}</p></li>
      <li><strong>{t("Leggi il modellino")}</strong><p>{t('Controlla linee operative e produzione istantanea, poi apri {comparison}.', { comparison: t('Confronta le ripartenze') })}</p></li>
      <li><strong>{t("Segui la ripresa")}</strong><p>{t('Usa {play} nella {timeline}. Con What If puoi cambiare le ipotesi.', { play: t('Riproduci'), timeline: t('Timeline di ripristino') })}</p></li>
    </ol>
    <div className="academy-panel lab"><h3><Activity size={20}/> {t("Legenda del modellino")}</h3><div className="prep-legend">{Object.entries(statusLabel).map(([state, text]) => <span className={`pill ${state}`} key={state}><i/>{t(text)}</span>)}</div>
      <p>{t("Il modello assume capacità costante dopo l’avvio. I tempi e i valori sono ipotesi dimostrative, non previsioni per uno stabilimento reale.")}</p>
      <details><summary>{t("Glossario essenziale")}</summary><dl><dt>{t("Dipendenza")}</dt><dd>{t("Risorsa necessaria perché un componente funzioni.")}</dd><dt>{t("Ripartenza")}</dt><dd>{t("Ritorno in produzione della prima linea coinvolta.")}</dd><dt>{t("Ripristino completo")}</dt><dd>{t("Conclusione di tutti gli interventi dello scenario.")}</dd></dl></details>
    </div>
  </div>
}
