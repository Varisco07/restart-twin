import { Activity, Box, Cpu, Factory, Layers3, Network, Play, RotateCcw, Workflow } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { asset } from '../components/Brand'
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
  const [restored, setRestored] = useState(false)
  return <div className="academy-split">
    <div className="lesson-copy">
      <p>Restart Twin nasce durante l’Innovation Week per aiutare i team IT, i responsabili di stabilimento e chi pianifica la continuità operativa a valutare come far ripartire la produzione dopo un’interruzione.</p>
      <p>Se il server degli ordini torna disponibile, sulla Linea A resta comunque da completare l’avvio dell’impianto. Pianificare questi passaggi insieme aiuta a capire quali linee possono ripartire prima.</p>
      <p>Il progetto è destinato alla presentazione a WeAreProject. Un possibile sviluppo commerciale sarebbe affiancare i servizi di infrastruttura e cybersecurity con esercitazioni di ripresa produttiva.</p>
    </div>
    <div className="academy-panel lab">
      <h3><Workflow size={20}/> Dal servizio alla linea</h3>
      <div className="lab-row"><Cpu size={19}/><strong>Server di fabbrica</strong><span className="pill online">Operativo</span></div>
      <div className="lab-row"><Factory size={19}/><strong>Linea A</strong><span className={`pill ${restored ? 'online' : 'recovery'}`}>{restored ? 'Operativa' : 'In avvio'}</span></div>
      <p aria-live="polite">{restored ? `Concluso l’avvio, la linea torna a produrre alla capacità di ${lines[0].rate} t/h.` : `Con i servizi disponibili, l’avvio della linea richiede ancora ${minutes(lines[0].duration)} nel modello.`}</p>
      <button className="button button-outline" onClick={() => setRestored(!restored)}>{restored ? <RotateCcw size={16}/> : <Play size={16}/>} {restored ? 'Rivedi l’avvio' : 'Completa l’avvio della linea'}</button>
    </div>
  </div>
}

const dependencyIcons = { network: Network, storage: Layers3, servers: Cpu, backup: Layers3 } satisfies Record<ServiceId, typeof Network>

export function DigitalTwin() {
  const [digital, setDigital] = useState(false)
  return <div className="twin-exercise">
    <div className="segmented" role="group" aria-label="Rappresentazione della Cartiera Aurora">
      <button aria-pressed={!digital} onClick={() => setDigital(false)}><Factory size={17}/> Fabbrica immaginaria</button>
      <button aria-pressed={digital} onClick={() => setDigital(true)}><Box size={17}/> Modello digitale</button>
    </div>
    <figure className="twin-figure">
      <div className="twin-picture" key={String(digital)}>{digital
        ? <div className="twin-graph" aria-label="Dipendenze della Linea A">{lines[0].dependencies.map(id => {
          const Icon = dependencyIcons[id]
          return <span key={id}><Icon size={21}/>{services.find(service => service.id === id)?.name}</span>
        })}<span><Factory size={21}/>{lines[0].name}</span></div>
        : <img src={asset('aurora.webp')} alt="Render illustrativo della fabbrica immaginaria e delle linee produttive" width="1320" height="880" />}</div>
      <figcaption><strong>{digital ? 'Il modello esplicita le dipendenze' : 'In fabbrica si lavora la materia'}</strong><p>{digital ? 'Per produrre, la Linea A richiede rete, archiviazione e server. Il modello registra questi collegamenti e permette di sperimentare cosa succede se un servizio manca.' : 'Le macchine trasformano materia prima in bobine. Sistemi informatici e operatori coordinano ordini, ricette e lavorazioni.'}</p></figcaption>
    </figure>
    <p>In ambito industriale un gemello digitale aiuta a studiare il comportamento di un impianto e può essere aggiornato con misure reali. Restart Twin usa lo stesso principio per rappresentare le dipendenze. Nella demo, capacità, tempi e stati sono sintetici e vengono elaborati nel browser.</p>
  </div>
}

export function FactoryExplorer() {
  const [selected, setSelected] = useState<ComponentId>('line-a')
  const component = [...lines, ...services].find(item => item.id === selected)!
  return <>
    <p className="lesson-lead">Aurora è una cartiera immaginaria dedicata al cartone riciclato. La tipologia industriale prende spunto dal caso pubblico Mondi di Duino. Macchinari, capacità, dati e infrastrutture del modello sono inventati per la dimostrazione.</p>
    <div className="factory-explorer academy-panel">
      <div className="map-stage"><FactoryMap minute={0} selected={selected} onSelect={setSelected} connections/></div>
      <div className="explorer-info">
        <label htmlFor="academy-component">Componente da esplorare</label><select id="academy-component" value={selected} onChange={event => setSelected(event.target.value as ComponentId)}>{[...lines, ...services].map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
        <div aria-live="polite"><h3>{component.name}</h3><p>{'product' in component ? `${component.product} · ${component.rate} t/h a regime.` : component.description}</p>
        {component.dependencies.length > 0 && <p><strong>Dipende da</strong> {component.dependencies.map(id => services.find(service => service.id === id)?.name.toLowerCase()).join(', ')}.</p>}
        {'product' in component && <p>Una volta disponibili tutti i servizi richiesti, la linea ha bisogno di {minutes(component.duration)} per riprendere la produzione con i parametri iniziali.</p>}</div>
      </div>
    </div>
    <p>Il data center è il raggruppamento logico di server, archiviazione e backup nello scenario di fermo. ERP, MES e PLC sono concetti industriali descritti nel glossario interno. Nel modellino la gestione di lotti e ordini è rappresentata dal servizio server.</p>
  </>
}

const stages = ['Fabbrica operativa', 'Interruzione sintetica', 'Impatto produttivo', 'Strategie di ripresa', 'Ripristino simulato']

export function InterruptionStory() {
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
    `Le tre linee sono disponibili. La capacità complessiva è ${factoryRate} t/h.`,
    'I servizi della sala server diventano indisponibili. La rete interna resta operativa.',
    `A e B si fermano, mentre la Linea C mantiene ${rateAt(plan, minute)} t/h in questa fase.`,
    `Con le ipotesi iniziali, la prima linea riparte dopo ${minutes(plans.economic.restart)} con Restart Twin e ${minutes(plans.traditional.restart)} con «${referencePlanLabel}».`,
    `Dopo ${minutes(plans.economic.full)} tutti i componenti sono operativi.`,
  ]
  return <div className="academy-panel story">
    <div className="story-steps" role="group" aria-label="Fasi dell’interruzione">{stages.map((name, index) => <button key={name} aria-pressed={stage === index} onClick={() => { setPlaying(false); setStage(index) }}><span>{index + 1}</span>{name}</button>)}</div>
    <div className="map-stage"><FactoryMap plan={plan} minute={minute} selected={component} onSelect={setComponent} connections/></div>
    <div className="story-caption"><div><h3>{stages[stage]}</h3><p>{details[stage]}</p></div><button className="button button-outline" onClick={() => { if (stage === stages.length - 1) setStage(0); setPlaying(!running) }}><Play size={16}/> {running ? 'Pausa' : stage === stages.length - 1 ? 'Rivedi la sequenza' : 'Riproduci la sequenza'}</button></div>
  </div>
}

export function StrategyExercise() {
  const [scenario, setScenario] = useState<ScenarioId>('datacenter')
  const [teams, setTeams] = useState(defaults.teams)
  const [goal, setGoal] = useState<Goal>('economic')
  const plans = useMemo(() => planRun(demoInput(scenario, { ...defaults, teams })), [scenario, teams])
  return <>
    <p className="lesson-lead">Per ogni scenario il motore ricava gli interventi dalle dipendenze della cartiera. Il piano «{referencePlanLabel}» dà precedenza ai servizi disponibili per il ripristino. {evaluatedPlanDescription} Puoi dare priorità al valore della produzione, alla prima ripartenza o a un equilibrio fra i due.</p>
    <div className="academy-panel strategy-filters">
      <label>Scenario<select value={scenario} onChange={event => setScenario(event.target.value as ScenarioId)}>{scenarios.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label>Squadre<select value={teams} onChange={event => setTeams(Number(event.target.value))}>{[1, 2, 3].map(value => <option key={value} value={value}>{value}</option>)}</select></label>
    </div>
    <GoalPicker goal={goal} onChange={setGoal}/><Comparison plans={{ traditional: plans.traditional, optimized: plans[goal] }} goal={goal}/>
    <p>La perdita stimata converte le tonnellate mancate in euro nelle prime 12 ore. Prova <strong>Backup indisponibile</strong> per vedere un caso con risultati uguali. Il motore usa la ricerca matematica di sequenze. L’IA è prevista per sviluppi futuri.</p>
  </>
}

export function Preparation() {
  return <div className="academy-split preparation">
    <ol className="prep-list">
      <li><strong>Imposta l’evento</strong><p>Scegli un’opzione in <b>Guasto simulato</b> e premi <b>Simula interruzione</b>.</p></li>
      <li><strong>Leggi il modellino</strong><p>Controlla linee operative e produzione istantanea, poi apri <b>Confronta le ripartenze</b>.</p></li>
      <li><strong>Segui la ripresa</strong><p>Usa <b>Riproduci</b> nella <b>Timeline di ripristino</b>. Con <b>What If</b> puoi cambiare le ipotesi.</p></li>
    </ol>
    <div className="academy-panel lab"><h3><Activity size={20}/> Legenda del modellino</h3><div className="prep-legend">{Object.entries(statusLabel).map(([state, text]) => <span className={`pill ${state}`} key={state}><i/>{text}</span>)}</div>
      <p>Il modello assume capacità costante dopo l’avvio. I tempi e i valori sono ipotesi dimostrative, non previsioni per uno stabilimento reale.</p>
      <details><summary>Glossario essenziale</summary><dl><dt>Dipendenza</dt><dd>Risorsa necessaria perché un componente funzioni.</dd><dt>Ripartenza</dt><dd>Ritorno in produzione della prima linea coinvolta.</dd><dt>Ripristino completo</dt><dd>Conclusione di tutti gli interventi dello scenario.</dd></dl></details>
    </div>
  </div>
}
