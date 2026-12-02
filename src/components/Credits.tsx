import { asset } from './Brand'
import { Workspace } from '../workspace/Workspace'

export default function Credits() {
  return <Workspace title="Crediti e licenze" subtitle="Materiali usati nel prototipo Restart Twin per l’Innovation Week.">
    <section className="panel work-panel">
      <h2>Progetto e demo</h2>
      <p>Restart Twin è stato sviluppato dal team dell’Innovation Week. Cartiera Aurora è una fabbrica immaginaria e tutti i dati predefiniti sono sintetici.</p>
      <p>Lo storico delle simulazioni, le configurazioni e i progressi sono salvati nel browser in uso. Il report PDF viene generato sul dispositivo.</p>
      <p>Quando attivata, la misurazione anonima conta le pagine e i guasti dimostrativi selezionati. I link condivisi e i dati salvati restano esclusi.</p>
    </section>
    <section className="panel work-panel">
      <h2>Materiali e software</h2>
      <ul className="credits-list">
        <li><strong>Restart Twin.</strong> Marchio testuale usato nell’interfaccia, nel report e nella favicon.</li>
        <li><strong>Cartiera Aurora.</strong> Illustrazione generata per la demo.</li>
        <li><strong>Inter e Sora.</strong> Caratteri dell’interfaccia, distribuiti con licenza SIL Open Font License 1.1.</li>
        <li><strong>Restart Report Sans.</strong> Carattere del PDF derivato da Liberation Fonts, con licenza SIL Open Font License 1.1. <a className="text-link" href={asset('report-font-license.txt')} download>Scarica l’avviso del font PDF</a></li>
        <li><strong>Lucide.</strong> Icone con licenza ISC. Le parti tratte da Feather sono distribuite con licenza MIT.</li>
        <li><strong>React, jsPDF e altre librerie.</strong> Gli avvisi raccolgono testi e attribuzioni delle licenze delle dipendenze di produzione. <a className="text-link" href={asset('third-party-notices.txt')} download>Scarica gli avvisi di terze parti</a></li>
      </ul>
    </section>
  </Workspace>
}
