import { useInterfaceLanguage } from '../components/LanguageProvider'
import { useMemo, useState } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import { decimal, euros, evaluateSelection, minutes, planRun, readyTasks, referencePlanLabel, goals } from '../simulation/engine'
import type { Plan } from '../simulation/engine'
import { demoInput } from '../simulation/model'
import type { RunInput } from '../simulation/model'
import { newAsset, templates } from './templates'
import { Workspace } from './Workspace'

const levels: { title: string; mission: string; input: RunInput }[] = [
  { title: 'Principiante', mission: 'La rete si ferma. Dopo il ripristino, una squadra può intervenire su una linea alla volta.', input: demoInput('network') },
  { title: 'Intermedio', mission: 'Il data center è indisponibile. La linea C continua a produrre. Scopri se puoi far ripartire una delle altre mentre alcuni servizi sono ancora fermi.', input: demoInput('datacenter') },
  { title: 'Avanzato', mission: 'Nell’hub logistico si fermano sia la gestione spedizioni sia lo smistatore. Due squadre devono dividersi fra tre flussi di uscita e lo smistatore.', input: {
    factory: { ...templates[2].factory, id: 'challenge-hub', assets: [...templates[2].factory.assets, { ...newAsset('line', 'Uscita regionale', 'regional'), rate: 125, duration: 55, dependencies: ['dispatch'] }] },
    event: { name: 'Fermo della gestione spedizioni e dello smistatore', description: 'Guasto sintetico nell’hub logistico.', failed: ['dispatch', 'sorter'] },
    durationPercent: 145,
  } },
]

function Results({ player, input }: { player: Plan; input: RunInput }) {
  const { t } = useInterfaceLanguage()
  const plans = useMemo(() => planRun(input), [input])
  const target = plans.economic
  const percentage = target.output ? Math.min(100, Math.round(100 * player.output / target.output)) : 100
  const loss = Math.round((player.loss - target.loss) * 100) / 100
  const deltaRestart = player.restart - target.restart
  const changed = target.steps.filter(task => (player.steps.find(step => step.id === task.id)?.end ?? 0) > task.end).sort((a, b) => a.end - b.end)
  return <div className="challenge-result">
    <div className="panel work-panel"><div className="work-row"><div><h3>{t("Punteggio di produzione")}</h3><p>{t('Nelle prime 12 ore: {actual} su {target} {unit} rispetto all’obiettivo «{goal}».', { actual: decimal(player.output), target: decimal(target.output), unit: t(input.factory.unit), goal: t(goals.economic.label) })}</p></div><strong className="score">{percentage} / 100</strong></div></div>
    <div className="panel work-panel">
      <h3>{t("Come è andata")}</h3>
      <table className="metric-table challenge-table"><thead><tr><th>{t("Indicatore")}</th><th>{t("Tu")}</th><th>{t(referencePlanLabel)}</th><th>Restart Twin</th></tr></thead><tbody>
        {[
          { name: 'Valore produzione mancata', format: (p: Plan) => euros(p.loss) },
          { name: 'Prima linea riavviata', format: (p: Plan) => minutes(p.restart) },
          { name: 'Ripristino completo', format: (p: Plan) => minutes(p.full) },
        ].map(({ name, format }) => <tr key={name}><th scope="row">{t(name)}</th>{[player, plans.traditional, target].map((plan, index) => <td key={index}>{format(plan)}</td>)}</tr>)}
      </tbody></table>
      <p>{loss > 0
        ? t('La tua sequenza stima {loss} in più di produzione mancata rispetto al piano «{goal}».', { loss: euros(loss), goal: t(goals.economic.label) })
        : t('La tua sequenza raggiunge lo stesso risultato economico del piano Restart Twin.')}{' '}
        {t(deltaRestart > 0 ? 'La tua prima linea riparte {time} dopo.' : deltaRestart < 0 ? 'La tua prima linea riparte {time} prima.' : 'La prima linea riparte allo stesso minuto.', { time: minutes(Math.abs(deltaRestart)) })}</p>
      <p>{changed.length
        ? t('Per migliorare, prova ad anticipare «{name}»: nella sequenza Restart Twin l’intervento si conclude a {time}.', { name: t(changed[0].name), time: minutes(changed[0].end) })
        : t('Hai ottenuto una sequenza competitiva. Prova il livello successivo per esercitarti con altri vincoli.')}</p>
    </div>
  </div>
}

export default function Challenge() {
  const { t } = useInterfaceLanguage()
  const [index, setIndex] = useState(0)
  const [selection, setSelection] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)
  const level = levels[index]
  const ready = readyTasks(level.input, selection)
  const player = submitted ? evaluateSelection(level.input, selection) : undefined
  function reset() {
    setSelection([])
    setSubmitted(false)
  }
  return <Workspace title="Challenge Mode" subtitle="Organizza la ripartenza. Il simulatore calcola l’effetto delle tue scelte.">
    <div className="segmented work-segmented" aria-label={t("Difficoltà")}>{levels.map((item, i) => <button key={item.title} aria-pressed={index === i} onClick={() => { setIndex(i); reset() }}>{t(item.title)}</button>)}</div>
    <div className="panel work-panel"><div className="work-row"><div><h2>{level.input.factory.name}</h2><p>{t(level.mission)}</p></div><span className="pill blue">{level.input.factory.teams} {t(level.input.factory.teams === 1 ? 'squadra' : 'squadre')}</span></div></div>
    <div className="challenge-grid">
      <section className="panel work-panel">
        <h3>{t("Attività disponibili")}</h3><p>{t("Mostriamo le attività che puoi assegnare dopo quelle già inserite. Il modello calcola quando potranno iniziare.")}</p>
        {ready.map(task => <button className="button button-outline task-choice" disabled={submitted} key={task.id} onClick={() => setSelection([...selection, task.id])}><strong>{t(task.name)}</strong><small>{minutes(task.duration)}</small></button>)}
        {!ready.length && <p>{t("Tutte le attività sono in sequenza.")}</p>}
      </section>
      <section className="panel work-panel">
        <h3>{t("La tua sequenza")}</h3>
        {!selection.length && <p>{t("Scegli la prima attività disponibile.")}</p>}
        <ol className="challenge-order">{selection.map(id => <li key={id}>{t(level.input.factory.assets.find(asset => asset.id === id)?.name ?? '')}</li>)}</ol>
        <div className="work-actions">
          <button className="button button-outline" disabled={!selection.length || submitted} onClick={() => setSelection(selection.slice(0, -1))}>{t("Annulla ultima scelta")}</button>
          <button className="button button-primary" disabled={Boolean(ready.length) || submitted} onClick={() => setSubmitted(true)}><Play size={16}/> {t("Calcola il risultato")}</button>
          <button className="text-link" onClick={reset}><RotateCcw size={15}/> {t("Ricomincia")}</button>
        </div>
      </section>
    </div>
    {player && <Results player={player} input={level.input}/>}
  </Workspace>
}
