# Restart Twin

Prototipo dell’Innovation Week per la simulazione delle interruzioni produttive in una cartiera immaginaria. Include il sito istituzionale, la Restart Twin Academy e la control room della Cartiera Aurora con tutorial guidato.

## Avvio locale

Requisiti: Node.js 20.19+ oppure 22.12+ e npm.

```sh
npm ci
npm run dev
```

Apri l’indirizzo indicato da Vite. Il pulsante **Prova la demo guidata** apre il tutorial nella control room. **Crea un’azienda** apre Factory Builder, **Impara** apre l’Academy e **Risultati** apre lo storico.

## Academy e tutorial

Apri **Academy** dalla navigazione principale. Il percorso ha sei moduli esplorabili in qualsiasi ordine. **Segna come completato** salva il progresso sul browser. Dal modulo finale puoi avviare il tutorial guidato, disponibile anche con il pulsante **Tutorial** nella control room.

Il [manuale interno](RESTART_TWIN_DOCUMENTATION.md) raccoglie formule, fonti, copione della demo e domande per la presentazione.

## Presentazione offline

Installa le dipendenze e prepara la build prima della presentazione. Immagini, icone e caratteri sono serviti localmente. Dopo la preparazione puoi scollegare Internet.

```sh
npm run build
npm run preview
```

Apri l’indirizzo locale indicato da Vite. La cartella `dist/` può anche essere servita da un server statico qualsiasi. La navigazione usa l’hash, quindi il simulatore si apre direttamente con `/#/simulatore`.

1. Seleziona **Data center indisponibile** e premi **Simula interruzione**.
2. Seleziona un elemento nel modellino per leggerne lo stato e le dipendenze.
3. Apri **Confronto** per leggere i risultati e la motivazione. Lo scenario **Backup indisponibile** mostra un caso in cui le strategie danno gli stessi risultati.
4. Usa **Riproduci**, il cursore o le tappe per osservare il ripristino. Il menu della timeline seleziona la strategia.
5. Modifica durate, valore per tonnellata, squadre o priorità in **What If**. **Riavvia** ripristina scenario e parametri iniziali.

## Factory Builder, report e storico

1. Apri **Crea un’azienda** e scegli **Cartiera**, **Azienda manifatturiera**, **Azienda di logistica** oppure **Da zero**.
2. Dai un nome all’azienda, configura componenti, valore della produzione e squadre. Una dipendenza indica ciò che deve ripartire prima. Puoi salvare e riaprire la configurazione nello stesso browser.
3. Scegli almeno un componente indisponibile e premi **Simula la mia azienda**.
4. Confronta gli obiettivi **Economica**, **Ripartenza rapida** e **Bilanciata** con il piano tradizionale. **Scarica report PDF** elabora il file sul dispositivo.
5. **Risultati** conserva i casi nel browser, permette di confrontarne due, ricalcolarli, modificare una copia o cancellarli. Usa **Salva nello storico** per memorizzare un obiettivo o parametri modificati dopo la prima simulazione.

## Presentazione Innovation Week

Apri **Presentazione Innovation Week** in fondo alla homepage oppure visita `/#/presentazione` dalla demo locale. Il percorso dura circa 3–5 minuti. Il terzo passaggio richiede il clic su **Simula interruzione**. **Ripristina demo** riporta il percorso al primo passaggio.

## Modello della simulazione

- I dati sintetici definiscono quattro servizi, tre linee, capacità nominali, dipendenze, durate e soglie di ritardo.
- Il piano tradizionale assegna gli interventi nell’ordine IT → linee. Il piano proposto esplora gli ordini compatibili con le dipendenze. Per ciascun ordine assegna gli interventi alla prima disponibilità compatibile. Ogni squadra esegue un solo intervento alla volta.
- L’obiettivo economico minimizza il valore della produzione mancata nelle prime 12 ore. L’obiettivo rapido anticipa la prima linea interessata. Il bilanciato combina produzione mancata, importanza e tempi. I tre obiettivi includono il tradizionale tra i candidati e spiegano lo scarto ottenuto. Il valore stimato si riferisce alla produzione mancata. Profitto, costi e danni effettivi richiedono dati aggiuntivi.
- Il momento della ripartenza è quello della prima linea coinvolta a tornare operativa. Il ripristino completo richiede la conclusione di ogni intervento, anche quando una parte della fabbrica produce già.
- La produzione si misura sommando il tempo operativo per la capacità di ogni linea. Gli ordini potenzialmente in ritardo si stimano dalla produzione non effettuata dopo la soglia di ciascuna linea, convertita in ordini equivalenti. Il modello assume capacità costante dopo l’avvio.
- Gli eventi modificano esclusivamente il modello locale. L’integrazione con impianti e l’analisi con IA appartengono alla roadmap.

## Struttura e verifiche

- `src/components/` contiene sito, modellino, timeline, confronto e controlli What If.
- `src/learning/` contiene Academy e tutorial.
- `src/workspace/` contiene Builder, Challenge, report, storico e presentazione.
- `src/simulation/` contiene dati, tipi, motore e test.
- `src/styles.css` contiene i token e gli stili condivisi.
- `public/assets/` contiene il marchio Twin Geometry ridisegnato dalla tavola di riferimento e il render illustrativo della cartiera.

```sh
npm run lint
npm test
npm run build
```
