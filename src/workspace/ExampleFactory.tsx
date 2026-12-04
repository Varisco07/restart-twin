import { useInterfaceLanguage } from '../components/LanguageProvider'
import { useState } from 'react'
import { trackExampleScenario } from '../components/analytics'
import { Workspace } from './Workspace'
import { RunResult } from './RunResult'
import { templates } from './templates'
import type { RunInput } from '../simulation/model'

const events = [
  { name: 'Pianificazione ordini indisponibile', description: 'La pianificazione condivisa blocca assemblaggio e confezionamento.', failed: ['planning'] },
  { name: 'Pressa fuori servizio', description: 'L’assemblaggio si ferma. Il confezionamento resta disponibile.', failed: ['press'] },
  { name: 'Fermo di due reparti', description: 'Pressa e confezionamento richiedono interventi distinti.', failed: ['press', 'packing'] },
]
const template = templates.find(item => item.id === 'manufacturing')!

export function ExampleFactory() {
  const { t } = useInterfaceLanguage()
  const [eventIndex, setEventIndex] = useState(0)
  const [run, setRun] = useState<RunInput>()
  return <Workspace title={template.factory.name} subtitle="Fabbrica manifatturiera dimostrativa con dati sintetici.">
    <section className="panel work-panel">
      <h2>{t("Scegli un guasto")}</h2>
      <label>{t("Interruzione")}
        <select value={eventIndex} onChange={event => setEventIndex(Number(event.target.value))}>
          {events.map((item, index) => <option value={index} key={item.name}>{t(item.name)}</option>)}
        </select>
      </label>
      <p>{t(events[eventIndex].description)}</p>
      <button className="button button-primary" onClick={() => {
        trackExampleScenario(eventIndex)
        setRun({
          factory: { ...template.factory, id: 'officina-aurora' },
          event: events[eventIndex],
          durationPercent: 100,
        })
      }}>{t("Simula interruzione")}</button>
      <a className="text-link" href="#/simulatore">{t("Torna alla Cartiera Aurora")}</a>
    </section>
    {run && <RunResult key={run.event.name} input={run}/>}
  </Workspace>
}
