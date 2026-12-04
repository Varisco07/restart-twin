# Restart Twin

Prototipo dell’Innovation Week per la simulazione delle interruzioni produttive in una cartiera immaginaria. Include il sito istituzionale, la Restart Twin Academy e la control room della Cartiera Aurora con tutorial guidato.

## Avvio su Windows

### 1. Installa Node.js

Scarica e installa [Node.js LTS](https://nodejs.org/), versione 22.12 o successiva. L’installazione include npm. Se avevi già aperto il terminale, chiudilo e riaprilo dopo l’installazione. Puoi controllare con `node -v` e `npm -v`.

### 2. Apri il terminale nella cartella giusta

Scarica **Restart-Twin-Completo.zip** dalla sezione **Assets** della [release su GitHub](https://github.com/Varisco07/restart-twin/releases/latest). In Esplora file, fai clic destro sullo ZIP e scegli **Estrai tutto**. Apri la cartella estratta e poi la sottocartella **Restart Twin**.

```text
Restart-Twin-Completo/
└── Restart Twin/
    ├── package.json
    ├── package-lock.json
    └── README.md
```

Quando vedi `package.json` e `package-lock.json`, clicca nella barra dell’indirizzo di Esplora file, scrivi `cmd` e premi **Invio**. Il Prompt dei comandi si apre già nella directory corretta.

Se hai già un Prompt aperto e hai estratto la cartella esterna direttamente sul Desktop, puoi arrivarci con questi comandi:

```bat
cd /d "%USERPROFILE%\Desktop\Restart-Twin-Completo\Restart Twin"
dir package*.json
```

Se hai estratto il progetto altrove o lo hai clonato da GitHub, usa il percorso della cartella che contiene i due file `package*.json`. Il metodo con la barra dell’indirizzo funziona anche quando il Desktop è su OneDrive.

### 3. Installa le dipendenze e avvia il sito

La prima volta, esegui questo comando. Serve una connessione Internet.

```bat
npm ci
```

Aspetta che ricompaia il prompt nella cartella del progetto. Se l’installazione è riuscita, esegui:

```bat
npm run dev
```

Quando compare la riga **Local**, apri nel browser l’indirizzo esatto che mostra, di solito `http://localhost:5173/`. Se Vite sceglie un’altra porta, usa quella indicata. Lascia il terminale aperto mentre usi il sito. Per fermarlo premi **Ctrl+C**. La volta successiva basta tornare nella cartella del progetto ed eseguire di nuovo `npm run dev`.

### Se il sito non parte

| Messaggio | Cosa fare |
| --- | --- |
| `EUSAGE` e riferimento a `package-lock.json` dopo `npm ci` | Entra nella sottocartella **Restart Twin** e controlla con `dir package*.json`. |
| `ENOENT` e riferimento a `package.json` dopo `npm run dev` | Apri il Prompt dalla cartella che contiene `package.json`, quindi ripeti il comando. |
| `npm` non riconosciuto | Installa Node.js LTS e riapri il terminale. |
| `ERR_CONNECTION_REFUSED` nel browser | Controlla che `npm run dev` sia ancora in esecuzione e apri l’indirizzo accanto a **Local**. Se quella riga manca, leggi l’errore nel terminale. |

## Prima prova

Dalla home, scegli **Prova la demo guidata**. Seleziona un guasto, premi **Simula interruzione** e guarda quali linee si fermano. Poi apri **Confronta le ripartenze** per vedere quando riparte la prima linea e come cambia il valore stimato della produzione mancata. Se conosci già la demo puoi scegliere **Apri il simulatore**.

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
3. Premi **Confronta le ripartenze** per vedere la sintesi. Apri **Tabella, grafico e metodo** per i dettagli. Lo scenario **Backup indisponibile** mostra un caso in cui le strategie danno gli stessi risultati.
4. Usa **Riproduci**, il cursore o le tappe per osservare il ripristino. Il menu della timeline seleziona la strategia.
5. Modifica durate, valore per tonnellata, squadre o priorità in **What If**. **Riavvia** ripristina scenario e parametri iniziali.

## Factory Builder, report e storico

1. Apri **Crea un’azienda** e scegli **Cartiera**, **Azienda manifatturiera**, **Azienda di logistica** oppure **Da zero**.
2. Dai un nome all’azienda, configura componenti, valore della produzione e squadre. Una dipendenza indica ciò che deve ripartire prima. Puoi salvare e riaprire la configurazione nello stesso browser.
3. Scegli almeno un componente indisponibile e premi **Simula la mia azienda**.
4. Confronta gli obiettivi **Minore perdita di produzione**, **Ripartenza rapida** e **Bilanciata** con il piano «Priorità ai servizi». **Scarica report PDF** elabora il file sul dispositivo.
5. **Storico** conserva i casi nel browser, permette di confrontarne due, ricalcolarli, modificare una copia o cancellarli. Usa **Salva nello storico** per memorizzare un obiettivo o parametri modificati dopo la prima simulazione.

## Pubblicazione su GitHub Pages

La demo è un sito statico. Per la versione online pubblica su Pages il contenuto di `dist/` nel branch `gh-pages`, dalla cartella radice di quel branch. Mantieni `main` come sorgente e aggiungi un file vuoto `.nojekyll` alla pubblicazione. Il branch di deploy contiene la build e indica nel messaggio del commit lo SHA di origine.

1. Da un checkout pulito, usa `npm ci`, `npm run lint`, `npm test` e `npm run build`.
2. Controlla che l’artefatto contenga solo `index.html` e `assets/`. Variabili `VITE_*` ed eventuali dati inclusi nel frontend sono pubblici. La demo usa dati sintetici e richiede zero segreti.
3. Pubblica solo un commit verificato da un account già autorizzato al push. In **Settings → Pages**, seleziona `gh-pages` e `/(root)` e attiva **Enforce HTTPS**.
4. Prova demo, storico, Builder e PDF dal link HTTPS. Per tornare a un rilascio precedente, individua il relativo commit su `gh-pages` e ripubblica esattamente il suo albero come nuovo commit, mantenendo la cronologia. Per annullare una singola pubblicazione quando il contenuto precedente esiste, puoi fare `git revert <commit-di-deploy>` su `gh-pages` e poi push. Alla prima pubblicazione puoi disattivare Pages finché non hai un altro rilascio verificato.

La build include una Content Security Policy nell’HTML e una policy `no-referrer`. Pages non offre header HTTP personalizzati per questa modalità di deploy, quindi la CSP nell’HTML non impone `frame-ancestors`. Il sito carica immagini, font e moduli dallo stesso sito. Il PDF è generato sul dispositivo. Storico, configurazioni e progressi sono salvati in `localStorage`, nel browser e per l’origine corrente. La demo non invia questi dati in rete. La misurazione facoltativa è descritta nella sezione sul rilascio. Usa dati fittizi anche nel Builder.

Prima di pubblicare, conferma con il team la dicitura del footer «© 2026 Team Restart Twin». La build usa il marchio testuale Restart Twin. I vettoriali Twin Geometry sono conservati in `design/`, fuori dalla build. Il render della Cartiera Aurora deriva dall’illustrazione generata per la demo. La scelta della licenza del codice spetta al titolare.

Il link **Crediti e licenze** apre `/#/crediti`. I comandi `npm run dev` e `npm run build` generano gli avvisi di terze parti dai pacchetti installati da lockfile. L’avviso per il carattere del PDF è conservato separatamente in `public/assets/report-font-license.txt`.

## Presentazione Innovation Week

Apri **Presentazione Innovation Week** in fondo alla homepage oppure visita `/#/presentazione` dalla demo locale. Il percorso dura circa 3–5 minuti. Il terzo passaggio richiede il clic su **Simula interruzione**. **Ripristina demo** riporta il percorso al primo passaggio.

## Modello della simulazione

- I dati sintetici definiscono quattro servizi, tre linee, capacità nominali, dipendenze, durate e soglie di ritardo.
- Il piano «Priorità ai servizi» assegna gli interventi nell’ordine IT → linee. Il piano proposto esplora gli ordini compatibili con le dipendenze. Per ciascun ordine assegna gli interventi alla prima disponibilità compatibile. Ogni squadra esegue un solo intervento alla volta.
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
- `public/assets/` contiene la favicon testuale e il render illustrativo della cartiera.

```sh
npm run lint
npm test
npm run build
```

## Release Firebase Hosting

Usa un checkout pulito di un commit raggiungibile su GitHub e avvia dalla root `npm ci` e `npm run build`. La build genera `dist/version.json` con lo SHA completo e lo stato `dirty`. Pubblica solo se lo SHA è presente e `dirty` è `false`. Le build da un archivio senza metadati Git riportano valori nulli.

1. Comprimi la cartella `dist/` in uno ZIP. Estrai lo ZIP in una cartella temporanea e confronta l'intera cartella estratta con la `dist/` originale (per esempio con `diff -qr dist /percorso/estratto/dist`).
2. Per il rilascio, usa dalla root `firebase deploy --only hosting --project <ID-progetto>`. Il file `firebase.json` usa la stessa `dist/`. Esegui lo ZIP e il deploy senza ricompilare tra i due passaggi.
3. Dopo il deploy verifica che `/version.json` corrisponda al file nello ZIP. Confronta anche `index.html` e i file JS e CSS di ingresso richiamati dalla pagina. L'artefatto per Hosting deve contenere solo i file generati in `dist/`.

## Condivisione, backup e rilascio

- Nei risultati, **Condividi scenario** genera un link contenente i parametri e i nomi del caso. Chi lo apre può ricalcolare i piani da un altro browser. Lo scenario viene salvato nello storico solo su richiesta. Condividi configurazioni dimostrative prive di dati riservati.
- Nello **Storico**, esporta e importa i casi in JSON. L’importazione valida il file e aggiunge gli identificativi mancanti. Lo storico legge anche il precedente formato a lista. Seleziona almeno due casi per confrontarli.
- Il simulatore collega anche **Officina Aurora**. In Presentazione usa le frecce, F per lo schermo intero ed Esc per uscirne. L’ultimo modulo dell’Academy include il quiz e l’attestato PDF.
- Per ripetere i controlli in locale esegui `npm ci`, `npm run lint`, `npm test`, `npm run build`, `npx playwright install chromium` e `npm run test:browser`, nell’ordine. La suite browser usa la build di produzione e controlla navigazione, tema, accessibilità con axe, backup, condivisione e attestato.
- Per questa versione, pubblica la build verificata con Firebase CLI dalla cartella che contiene `firebase.json` e `dist/`. Il workflow di pubblicazione automatica richiede ancora l’abilitazione su GitHub.
- La misurazione Plausible è disattivata nelle build standard. Per attivarla, registra il dominio nel tuo account Plausible e imposta `RESTART_TWIN_PLAUSIBLE_DOMAIN` prima della build. L’integrazione invia solo identificativi predefiniti delle pagine e dei guasti, senza cookie, dati del Builder, query o frammenti. Il fornitore riceve i normali metadati della richiesta HTTP. La demo continua a funzionare anche offline.
- Il selettore inglese si applica alla Home e alle schermate interne, incluse Academy, tutorial e confronto delle strategie. I PDF generati mantengono il testo italiano.
