import { asset } from './Brand'
import { useLanguage } from './LanguageProvider'
import { Workspace } from '../workspace/Workspace'

const copy = {
  it: {
    project: 'Progetto e demo',
    introduction: 'Restart Twin è stato sviluppato dal team dell’Innovation Week. Cartiera Aurora è una fabbrica immaginaria e tutti i dati predefiniti sono sintetici.',
    storage: 'Lo storico delle simulazioni, le configurazioni e i progressi sono salvati nel browser in uso. Il report PDF viene generato sul dispositivo.',
    analytics: 'Quando attivata, la misurazione anonima conta le pagine e i guasti dimostrativi selezionati. I link condivisi e i dati salvati restano esclusi.',
    materials: 'Materiali e software',
    assets: [
      { name: 'Restart Twin', text: 'Marchio testuale usato nell’interfaccia, nel report e nella favicon.' },
      { name: 'Cartiera Aurora', text: 'Illustrazione generata per la demo.' },
      { name: 'Inter e Sora', text: 'Caratteri dell’interfaccia, distribuiti con licenza SIL Open Font License 1.1.' },
      { name: 'Restart Report Sans', text: 'Carattere del PDF derivato da Liberation Fonts, con licenza SIL Open Font License 1.1.', file: 'report-font-license.txt', download: 'Scarica l’avviso del font PDF' },
      { name: 'Lucide', text: 'Icone con licenza ISC. Le parti tratte da Feather sono distribuite con licenza MIT.' },
      { name: 'React, jsPDF e altre librerie', text: 'Gli avvisi raccolgono testi e attribuzioni delle licenze delle dipendenze di produzione.', file: 'third-party-notices.txt', download: 'Scarica gli avvisi di terze parti' },
    ],
  },
  en: {
    project: 'Project and demo',
    introduction: 'The Innovation Week team developed Restart Twin. Aurora Paper Mill is a fictional factory, and all preset data is synthetic.',
    storage: 'Your browser stores simulation history, configurations and progress. Your device generates the PDF report.',
    analytics: 'When enabled, anonymous analytics counts page visits and selections of preset outage scenarios. Shared links and saved data are excluded.',
    materials: 'Materials and software',
    assets: [
      { name: 'Restart Twin', text: 'Wordmark used in the interface, the report and the favicon.' },
      { name: 'Aurora Paper Mill', text: 'Illustration generated for the demo.' },
      { name: 'Inter and Sora', text: 'Interface typefaces distributed under the SIL Open Font License 1.1.' },
      { name: 'Restart Report Sans', text: 'PDF typeface based on Liberation Fonts and distributed under the SIL Open Font License 1.1.', file: 'report-font-license.txt', download: 'Download the PDF font license notice' },
      { name: 'Lucide', text: 'Icons distributed under the ISC license. Components from Feather are distributed under the MIT license.' },
      { name: 'React, jsPDF and other libraries', text: 'The notices contain license texts and attributions for production dependencies.', file: 'third-party-notices.txt', download: 'Download third-party notices' },
    ],
  },
}

export default function Credits() {
  const { language } = useLanguage()
  const labels = copy[language]

  return <Workspace title="Crediti e licenze" subtitle="Materiali usati nel prototipo Restart Twin per l’Innovation Week.">
    <section className="panel work-panel" lang={language}>
      <h2>{labels.project}</h2>
      <p>{labels.introduction}</p>
      <p>{labels.storage}</p>
      <p>{labels.analytics}</p>
    </section>
    <section className="panel work-panel" lang={language}>
      <h2>{labels.materials}</h2>
      <ul className="credits-list">
        {labels.assets.map(({ name, text, file, download }) => <li key={name}>
          <strong>{name}.</strong> {text}
          {file && <> <a className="text-link" href={asset(file)} download>{download}</a></>}
        </li>)}
      </ul>
    </section>
  </Workspace>
}
