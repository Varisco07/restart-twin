# Restart Twin — Documentazione del team

Riferimento interno per Innovation Week. I dati della Cartiera Aurora sono sintetici. I risultati numerici sono calcolati con il motore del prototipo. Le proposte commerciali sono ipotesi da validare.

## 1. Identità del progetto

Restart Twin è un prototipo realizzato da Nicolò Varisco, Alessandro Seghezzi, Gabriele Cattaneo e Mattia Riva, quattro studenti di un istituto tecnico informatico. Comprende il sito istituzionale, l’Academy e il simulatore della Cartiera Aurora con tutorial guidato.

## 2. Significato del nome e del logo

**Restart** indica la ripartenza operativa. **Twin** indica il gemello digitale. Il simbolo Twin Geometry intreccia due forme, come fabbrica e modello. Il sistema visivo comprende il marchio orizzontale, il simbolo e la favicon. La palette usa grafite `#101216`, Electric Blue `#397BFF`, Digital Teal `#2DD4BF` e Ice White `#F5F7FA`.

## 3. Mission e vision

- **Missione.** Rendere leggibili le dipendenze fra servizi digitali e linee industriali e dare ai responsabili un modo per confrontare la ripresa prima di un fermo.
- **Visione.** Portare le esercitazioni di continuità operativa in un ambiente condiviso fra IT, produzione e direzione, usando modelli verificati per ogni stabilimento.

## 4. Problema di mercato

La disponibilità di un server rappresenta un indicatore tecnico. La produzione riparte quando sono disponibili tutti i servizi richiesti e termina il riavvio dell’impianto. Team diversi possono avere obiettivi diversi, come proteggere i backup, rispettare consegne urgenti o contenere le ore di fermo. Serve un confronto che mostri il costo operativo di ciascuna sequenza. Dimensione della domanda, priorità e disponibilità a pagare richiedono interviste e progetti pilota.

## 5. Proposta di valore

Si seleziona un evento sintetico, si vedono i reparti coinvolti e si confrontano due piani a parità di risorse. La sequenza mostrata è motivabile con dipendenze, priorità e risultati riproducibili. Responsabili di produzione, IT e continuità operativa possono discutere le stesse ipotesi e verificare come le scelte influenzano la ripresa.

## 6. Collegamento con WeAreProject

WeAreProject descrive attività relative a infrastrutture, cloud, cybersecurity e trasformazione digitale. È il destinatario della presentazione. Una collaborazione ipotetica potrebbe associare servizi di protezione e ripristino IT a esercitazioni sulla ripartenza di stabilimento. Il prototipo è un progetto studentesco indipendente. [Profilo aziendale WeAreProject](https://www.weareproject.com/wp-content/uploads/2024/07/WeAreProject_CompanyProfile_2024_Ita.pdf)

## 7. Caso studio del Gruppo Mondi

Riferimento pubblico di settore. Mondi ha annunciato nel 2025 l’avvio a Duino di una macchina per produrre carta riciclata per cartone ondulato. Il caso offre un esempio reale della tipologia industriale rappresentata nella demo. Cartiera Aurora è immaginaria e usa esclusivamente topologie, linee, valori e dati inventati. Il brief non indicava uno stabilimento, quindi per documentare l’ispirazione abbiamo scelto Duino. [Comunicato ufficiale sul sito di Duino](https://www.mondigroup.com/news-and-insight/2025/mondi-successfully-starts-up-recycled-containerboard-machine-in-duino-italy/)

## 8. Descrizione di Cartiera Aurora

Aurora è una cartiera immaginaria dedicata al cartone riciclato. Il modellino rappresenta tre linee con prodotti dimostrativi denominati carta da imballaggio, bobine industriali e carta tecnica. La capacità aggregata è 25 t/h, pari a 300 t in 12 ore con disponibilità piena. Non sono state importate topologie, dati o infrastrutture di Mondi o WeAreProject.

## 9. Spiegazione del Digital Twin

Un gemello digitale rappresenta aspetti utili di una risorsa o processo. In produzione può integrare osservazioni reali, scenari e modelli validati per un obiettivo preciso. Nella demo la rappresentazione è un grafo semplificato di dipendenze. Parametri e stati derivano dal codice e dall’interazione dell’utente. [NIST — Digital Twins for Advanced Manufacturing](https://www.nist.gov/programs-projects/digital-twins-advanced-manufacturing)

## 10. Componenti del modellino

| Componente | Ruolo nel modello | Dipendenze | Durata base di intervento |
|---|---|---|---:|
| Rete interna | Connessione condivisa | Nessuna | 65 min |
| Archiviazione | Ricette e dati di lavorazione | Rete | 115 min |
| Server di fabbrica | Supervisione, lotti e ordini | Rete, archiviazione | 85 min |
| Backup | Copia dei dati. Il modello consente alle linee di produrre durante il ripristino del backup | Rete | 135 min |
| Linea A, carta da imballaggio | 12 t/h | Rete, archiviazione, server | 45 min |
| Linea B, bobine industriali | 8 t/h | Rete, archiviazione | 25 min |
| Linea C, carta tecnica | 5 t/h | Rete | 60 min |

Il **data center** raggruppa server, archiviazione e backup nello scenario corrispondente. Il modello non istanzia ERP, MES e PLC come componenti autonomi. Il servizio server rappresenta in forma aggregata alcune funzioni digitali legate a lotti e ordini.

## 11. Funzionamento del simulatore

1. A fabbrica disponibile, le tre linee producono alla capacità nominale.
2. La scelta di un evento definisce quali servizi diventano indisponibili al minuto zero.
3. Il modello evidenzia servizi dipendenti e linee coinvolte. Le linee coinvolte richiedono un intervento di riavvio dopo le proprie dipendenze.
4. Il motore calcola il piano «Priorità ai servizi» e i tre obiettivi Restart Twin. L’utente seleziona un obiettivo e confronta risultati, grafico di capacità oraria e sequenza.
5. Con la timeline si osservano i passaggi da indisponibile a in ripristino e operativo. Con **What If** si ricalcola la simulazione e si torna al minuto zero.

## 12. Manuale pratico di utilizzo

Eseguire la demo con durate al 100%, 680 €/t, una squadra e priorità A alta, B media, C bassa. Per tornare a queste ipotesi usare **Riavvia** o l’icona **Riavvia simulazione**.

| Passaggio | Interazione | Cosa vedere e dire |
|---|---|---|
| 1. Entrare | Dalla homepage, **Apri il simulatore** oppure **Prova la demo guidata**. In alternativa, **Academy** → **Preparati alla simulazione** → **Inizia il tutorial guidato** | «Partiamo da Cartiera Aurora, un modello locale con 3 linee operative, 4 servizi disponibili e 25 t/h». |
| 2. Selezionare l’evento | Nel menu **Guasto simulato** selezionare **Data center indisponibile** | «Qui cambiamo un’ipotesi del modello. L’evento coinvolge tre servizi mentre la rete resta disponibile». |
| 3. Applicare il fermo | Premere **Simula interruzione** | A e B diventano rosse, C resta verde acqua. Leggere 1/3 linee, 1/4 servizi e 5 t/h. «Il motore ricava l’impatto dalle dipendenze». |
| 4. Leggere il confronto | Selezionare **Confronta le ripartenze** | «Il piano Restart Twin fa ripartire B dopo 2 h 20. Nel piano tradizionale la prima linea riparte dopo 6 h 20. In entrambi i casi il ripristino completo avviene dopo 6 h 45». |
| 5. Spiegare i valori | Indicare la tabella e il grafico | «Arriviamo a 227,3 t prodotte in 12 ore invece di 170 t. Il modello stima 6 ordini a rischio invece di 18 e circa 49.413 € di produzione mancata invece di 88.400 €». |
| 6. Mostrare la sequenza | **Panoramica** → **Timeline di ripristino**. Selezionare **Restart Twin** e premere **Riproduci**, oppure scegliere una tappa | «Archiviazione a 1 h 55, B a 2 h 20, server a 3 h 45, A a 4 h 30, backup a 6 h 45». Le tappe permettono di fermarsi esattamente su un intervento. |
| 7. Provare una variante | **What If** → **Valore della produzione**. Cambiare il valore e tornare a **Confronto** | «Il valore per tonnellata cambia la stima in euro. Con un unico prezzo positivo per tutte le linee, i tempi rimangono uguali». Poi usare **Ripristina parametri**. |
| 8. Verificare un caso senza vantaggio | **Panoramica** → **Guasto simulato** → **Backup indisponibile** → **Simula interruzione** | «Tutte le linee continuano a produrre. Le strategie coincidono e la perdita produttiva è zero». |

### Sequenze verificate nel codice con lo scenario Data center

| Strategia | Interventi e minuto di fine | Prima linea | Ripristino completo | Produzione in 12 h | Ordini a rischio | Perdita |
|---|---|---:|---:|---:|---:|---:|
| Tradizionale | Archiviazione 115, server 200, backup 335, A 380, B 405 | 380 min | 405 min | 170 t | 18 | 88.400 € |
| Restart Twin | Archiviazione 115, B 140, server 225, A 270, backup 405 | 140 min | 405 min | 227,3 t | 6 | 49.413 € |

La differenza di circa 38.987 € è il valore ipotetico della produzione mancata evitata nello scenario. Per verificare i valori eseguire `npm test` e ripetere i passaggi con i parametri iniziali. [Test del motore](src/simulation/engine.test.ts)

## 13. Spiegazione degli scenari disponibili

| Evento sintetico | Stato iniziale dopo l’evento |
|---|---|
| Data center indisponibile | Archiviazione, server e backup indisponibili. A e B ferme, C a 5 t/h. |
| Interruzione dei servizi IT | Server indisponibili. A ferma, B e C a 13 t/h complessive. |
| Backup indisponibile | Backup indisponibile. Tutte le linee producono a 25 t/h. |
| Guasto della rete interna | Rete indisponibile, servizi dipendenti irraggiungibili e tre linee ferme. La rete va ripristinata prima del riavvio delle linee. |

Gli eventi sono cambi di stato nel modello e non descrivono procedure per provocare interruzioni reali.

## 14. Formule matematiche

Definire `H = 720 min`, `r_i` in t/h, `T_i` come minuto di fine riavvio della linea, `D_i` come soglia di ritardo in minuti, `Q_i` come tonnellate per ordine, `V` in €/t e `P_i` come priorità. Per le linee mai ferme, `T_i = 0`.

- Durata dell’intervento: `max(1, round(durataBase × percentuale / 100))` minuti.
- Inizio intervento: il maggiore fra la disponibilità della prima squadra e la fine delle dipendenze interessate.
- Fine intervento: `inizio + durata`.
- Produzione mancata della linea: `M_i = r_i × min(H, T_i) / 60`.
- Produzione nelle prime 12 ore: `Σ(r_i × H / 60 - M_i)`.
- Stima di perdita economica: `V × Σ M_i`.
- Ordini a rischio: `Σ ceil(r_i × max(0, min(H,T_i) - D_i) / (60 × Q_i))`.
- Punteggio del piano: `V × Σ(M_i × P_i)`.
- Prima linea riavviata: minimo `T_i` positivo, oppure *Nessun fermo* quando tutte le linee sono rimaste disponibili.
- Ripristino completo: massimo dei minuti di fine degli interventi.

| Linea | Soglia ritardo | Tonnellate per ordine | Priorità base |
|---|---:|---:|---:|
| A | 150 min | 6 t | 3 |
| B | 105 min | 4 t | 2 |
| C | 110 min | 2,5 t | 1 |

Con il piano Restart Twin del caso Data center, A perde `12 × 270 / 60 = 54 t` e B perde `8 × 140 / 60 = 18,666… t`. C continua a produrre. Si ottengono `300 − 72,666… = 227,333… t` e `72,666… × 680 = 49.413,333… €`. L’interfaccia arrotonda a una cifra decimale le tonnellate e all’euro la perdita.

## 15. Algoritmi realmente implementati

- **Creazione delle attività.** Si includono i servizi direttamente colpiti dall’evento e le linee il cui elenco di dipendenze contiene almeno uno di tali servizi. Per un servizio non colpito direttamente, lo stato visualizzato può comunque risultare indisponibile per una dipendenza.
- **Piano tradizionale.** Ordine di baseline da codice, servizi prima e poi linee. Con più squadre e dipendenze diverse, alcuni interventi possono comunque sovrapporsi fra squadre.
- **Piano Restart Twin.** Ricerca deterministica degli ordini topologici compatibili. Per ogni ordine, il planner fissa l’inizio al primo momento compatibile e, tra le squadre già libere a quell’istante, sceglie quella diventata disponibile più di recente. In parità ulteriore resta la prima per indice. Ciascuna squadra esegue al massimo un intervento alla volta.
- **Selezione.** Il tradizionale è il candidato iniziale per ogni obiettivo. **Minore perdita di produzione** ordina per valore mancato, prima ripartenza e ripristino completo. **Ripartenza rapida** ordina per prima ripartenza, valore mancato e ripristino completo.
- **Bilanciata.** Pesa per il 35% il valore mancato diviso per il valore nominale a 12 ore, per il 30% il valore mancato ponderato diviso per tre volte il valore nominale, per il 15% la prima ripartenza e per il 10% il ripristino completo, entrambi divisi per la somma delle durate. Il restante 10% pesa la somma dei minuti di fine intervento (tagliati a 720) moltiplicati per l’importanza dei componenti, normalizzata con l’orizzonte e la somma delle importanze. Questi pesi sono ipotesi di prodotto da validare.
- **Regressione verificata.** Nel vecchio metodo, con due squadre, rete indisponibile e priorità A/B/C pari a 1/1/3, il criterio ponderato stimava 33.603,33 € di produzione mancata contro 31.620 € del tradizionale. L’obiettivo economico include il tradizionale tra i candidati, quindi può pareggiarlo o migliorarlo sul valore mancato. Gli altri possono preferire una ripresa più rapida o maggiore importanza anche con un valore mancato superiore. La UI rende visibile lo scarto.
- **Limite algoritmico.** Il risultato è il migliore fra i programmi generati dalla regola di assegnazione. Dipendenze più ricche, squadre specializzate o condizioni di impianto reali richiedono una validazione e un approccio più esteso.

## 16. Significato degli indicatori

La panoramica indica componenti disponibili, tempo e capacità produttiva istantanea in t/h. Il confronto aggrega produzione in tonnellate, ordini equivalenti a rischio e valore economico nelle prime 12 ore. La prima linea riavviata è una tappa parziale. Il ripristino completo include tutti gli interventi, anche backup o altri servizi che non bloccavano ulteriormente la produzione.

## 17. Glossario tecnico

| Termine | Significato |
|---|---|
| IT | Sistemi informatici, reti e servizi digitali dell’organizzazione. |
| OT | Tecnologie che monitorano o controllano i processi fisici. |
| ERP | Gestionale per risorse, acquisti, ordini e altre attività aziendali. |
| MES | Sistema di supervisione e tracciamento dell’esecuzione della produzione. |
| PLC | Controllore programmabile che gestisce operazioni locali di una macchina o linea. |
| Data center | Ambiente che ospita sistemi di elaborazione e servizi dati. |
| Storage | Archiviazione di dati necessari a sistemi e processi. |
| Backup | Copia dei dati da cui è possibile recuperare informazioni. |
| Dipendenza | Servizio necessario per operare o per avviare un componente. |
| Continuità operativa | Capacità di continuare o riprendere attività critiche. |
| RTO | Obiettivo di tempo per la ripresa. Nella demo il tempo stimato è un risultato, distinto da un obiettivo concordato. |
| KPI | Indicatore con cui confrontare lo stato o il risultato. |
| What If | Variazione di ipotesi per verificare quanto cambia il risultato. |

## 18. Ruolo futuro dell’intelligenza artificiale

Possibili estensioni includono suggerimenti nella ricostruzione delle dipendenze e stime di durata da dati storici autorizzati. Ogni proposta dovrebbe riportare evidenza e incertezza ed essere rivedibile da un responsabile. Oggi il motore usa dati tipizzati, formule e ricerca deterministica. Ogni risultato può essere ricalcolato con gli stessi input.

## 19. Business Model Canvas

| Blocco | Ipotesi da verificare |
|---|---|
| Segmenti di clientela | Stabilimenti con forte dipendenza da servizi IT e processi critici, a partire da un sito pilota. |
| Proposta di valore | Modellare il collegamento fra recupero IT e ritorno della capacità produttiva. |
| Canali | Vendita tecnica, integratori IT/OT, progetti pilota per singolo sito. |
| Relazioni | Supporto alla modellazione iniziale e revisione periodica degli scenari. |
| Ricavi | Onboarding del sito, licenza ricorrente e sessioni di esercitazione. |
| Attività chiave | Mappatura delle dipendenze, calibrazione, simulazioni e validazione. |
| Risorse chiave | Motore, modello dati, competenze industriali e tempo dei referenti di stabilimento. |
| Partner chiave | Potenziali integratori e fornitori di continuità operativa. |
| Costi | Sviluppo, integrazione, validazione sul campo e supporto. |

## 20. Analisi della concorrenza

| Riferimento | Capacità pubblicamente descritta | Elemento da verificare in un confronto commerciale |
|---|---|---|
| [Siemens Plant Simulation](https://www.siemens.com/en-us/products/tecnomatix/plant-simulation-software/) | Modella e ottimizza flussi, capacità e utilizzo di risorse. | Quanto lavoro richiede impostare uno scenario di ripresa IT/OT. |
| [AnyLogic per la produzione](https://www.anylogic.com/manufacturing/) | Simulazione generale applicabile ai processi produttivi. | Quanto è riutilizzabile il modello fra impianti e team diversi. |
| [Veeam Recovery Verification](https://helpcenter.veeam.com/docs/vbr/userguide/recovery_verification_overview.html) | Verifica la recuperabilità di backup e repliche in ambienti supportati. | Come collegare una verifica tecnica a una stima dell’impatto sulle linee. |
| Piani manuali e fogli di calcolo | Alternativa operativa usata per rappresentare attività e dipendenze durante esercitazioni. | Che valore aggiungono simulazione, riproducibilità e leggibilità. |

La tesi di differenziazione da testare è un’interfaccia dedicata alla ripartenza produttiva dopo un fermo IT. La tabella è un confronto di posizionamento e non misura prestazioni o completezza dei prodotti.

## 21. Analisi SWOT

| Categoria | Analisi |
|---|---|
| Punti di forza | Ambiente riproducibile, modellino esplorabile e sequenze motivate da vincoli leggibili. |
| Punti deboli | Modello ridotto, tempi sintetici e assenza di convalida operativa. |
| Opportunità | Esercitazioni condivise fra IT, OT e responsabili di produzione. |
| Minacce | Costo di integrazione, qualità dei dati, soluzioni già presenti e fiducia negli esiti. |

## 22. Strategia commerciale

1. Intervistare referenti di produzione, IT e continuità per capire come definiscono «ripartenza».
2. Pilotare un solo reparto con dati autorizzati e convalidare un insieme ridotto di dipendenze e durate.
3. Confrontare tempi stimati e osservati in esercitazioni pianificate. Misurare tempo per costruire il modello, quota di dipendenze confermate e scarto delle stime.
4. Valutare prezzo e supporto sulla base del costo reale di onboarding e dell’utilità misurata. Il prototipo non dimostra disponibilità a pagare, margini o ritorno economico.

## 23. Architettura software

Il router usa l’hash e consente a un server statico di servire homepage, moduli e simulatore. La UI React separa contenuti, visualizzazioni, controlli e tutorial. I dati sono condivisi fra simulatore e Academy. Il motore calcola piani senza stato di interfaccia. Gli esempi interattivi importano lo stesso motore, la mappa e il componente di confronto. I progressi Academy e l’indicatore di completamento del tutorial sono salvati come valori locali del browser.

## 24. Tecnologie utilizzate

React, TypeScript, Vite, CSS, SVG, Lucide, jsPDF e font locali tramite Fontsource. Vitest verifica motore e regole del percorso. ESLint verifica il codice. La simulazione, gli asset e la guida funzionano sul browser servito localmente.

## 25. Struttura delle cartelle

| Percorso | Contenuto |
|---|---|
| `src/main.tsx` | Router hash e caricamento pagine. |
| `src/components/` | Sito, control room, mappa, confronto e What If. |
| `src/learning/` | Academy, moduli, tutorial, conservazione dei progressi e test. |
| `src/simulation/` | Dati sintetici, modello configurabile, formule, planner e test. |
| `src/workspace/` | Builder, risultati, Challenge, storico, PDF e modalità presentazione. |
| `public/assets/` | Marchio e immagine illustrativa. |
| `dist/` | Build statica dopo `npm run build`. |
| `README.md` | Avvio rapido e percorso dimostrativo. |

## 26. Istruzioni di installazione e avvio

Usare Node.js 20.19+ oppure 22.12+ e npm.

```sh
npm ci
npm run dev
```

Per la presentazione, preparare la build in anticipo e avviarla con `npm run preview`. Aprire l’URL indicato da Vite. L’installazione iniziale scarica i pacchetti. Dopo averla completata, il sito usa risorse locali. Un dispositivo sulla stessa rete del computer può aprire la demo se il server è avviato con `npm run preview -- --host 0.0.0.0` e la rete locale consente la connessione alla porta riportata da Vite.

```sh
npm run lint
npm test
npm run build
npm run preview
```

## 27. Differenze tra prototipo e prodotto definitivo

| Prototipo | Sviluppo commerciale ipotetico |
|---|---|
| Una cartiera sintetica | Modelli specifici per stabilimento e revisione delle dipendenze. |
| Interventi deterministici | Durate calibrate, disponibilità variabile e competenze differenziate. |
| Quattro eventi selezionabili | Biblioteca di esercitazioni e configurazioni autorizzate. |
| Stima indiretta tramite tonnellate e prezzo | Indicatori concordati e validati, con costi distinti per linea e intervalli d’incertezza. |
| Browser locale, progressi sul dispositivo | Ruoli utente, condivisione controllata, versionamento e audit. |

## 28. Roadmap futura

- **Fase 1 completata.** Cartiera Aurora, scenari industriali, confronto, What If, Academy e tutorial.
- **Fase 2 · Innovation Week.** Factory Builder, tre obiettivi verificabili, PDF nel browser, Challenge, storico e presentazione.
- **Fase 3 · Gennaio/febbraio 2027.** Roadmap per interpretazione avanzata dei risultati, assistenza IA con supervisione umana e valutazione delle integrazioni industriali. Prima di un uso aziendale servono un reparto pilota, vincoli più realistici, dati autorizzati e stime con incertezza.

## 29. Limiti del progetto

- Quattro scenari originali nella control room. Il Builder aggiunge interruzioni configurabili con al massimo otto componenti e tre squadre. Il limite consente la ricerca rapida degli ordini nel browser.
- Tempi fissi, capacità nominale dopo il riavvio, assenza di ramp-up, scorte, turni e recupero arretrati.
- Il valore in euro è una proxy del valore della produzione mancata. Penali, margini e costi d’intervento non sono inclusi.
- Gli ordini a rischio sono equivalenti stimati, non ordini estratti da un gestionale.
- Il modello non effettua ripristini su sistemi reali. Il tutorial memorizza il completamento. Lo storico conserva parametri, scenario e obiettivo sul dispositivo e ricalcola i risultati quando si riapre un caso.
- L’uso operativo richiede dati autorizzati, verifica delle dipendenze e convalida con referenti industriali.

## 30. Fonti e riferimenti

- Team, marchio, obiettivi e contesto Innovation Week. Brief del progetto e asset in [public/assets](public/assets/).
- Dati sintetici e implementazione. [Dati](src/simulation/data.ts), [motore](src/simulation/engine.ts), [test](src/simulation/engine.test.ts).
- Attività di WeAreProject. [Profilo ufficiale](https://www.weareproject.com/wp-content/uploads/2024/07/WeAreProject_CompanyProfile_2024_Ita.pdf).
- Duino e carta riciclata per ondulato. [Mondi Group](https://www.mondigroup.com/news-and-insight/2025/mondi-successfully-starts-up-recycled-containerboard-machine-in-duino-italy/).
- Gemelli digitali e ISO 23247. [NIST — Manufacturing Digital Twin Standards](https://www.nist.gov/publications/manufacturing-digital-twin-standards).
- Analisi comparativa. [Siemens](https://www.siemens.com/en-us/products/tecnomatix/plant-simulation-software/), [AnyLogic](https://www.anylogic.com/manufacturing/), [Veeam](https://helpcenter.veeam.com/docs/vbr/userguide/recovery_verification_overview.html).

## Appendice A — Preparazione della presentazione

### Pitch di 30 secondi

«Quando un servizio informatico si ferma, sapere quando torna online è solo una parte del problema. Restart Twin collega servizi e linee in un gemello digitale e confronta due piani di ripresa. Nella Cartiera Aurora possiamo vedere cosa si ferma, quando riparte la prima linea e come cambia la produzione. È un prototipo dell’Innovation Week con dati sintetici, pensato per esercitazioni di continuità industriale.»

### Pitch di due minuti

«Immaginate una fabbrica in cui il server degli ordini torna online. La linea può ripartire solo dopo che anche rete e dati sono disponibili ed è terminato il riavvio fisico. Team IT e produzione devono quindi concordare cosa fare prima.

Abbiamo costruito Restart Twin, un prototipo con un gemello digitale della Cartiera Aurora. Tre linee dipendono da quattro servizi. Una persona può partire dall’Academy per esplorare il modello o entrare nella control room e farsi guidare dal tutorial.

Simuliamo il data center indisponibile. Le linee A e B si fermano, la C continua a produrre. Con una squadra, il piano «Priorità ai servizi» completa prima gli interventi IT. Il piano Restart Twin verifica le dipendenze e valuta se conviene anticipare una linea. Nei nostri dati, la Linea B può ripartire dopo 2 ore e 20, mentre il ripristino completo rimane a 6 ore e 45. La tabella mostra anche tonnellate prodotte, ordini a rischio e valore stimato della produzione mancata.

I risultati vengono calcolati nel browser, senza AI, con dati sintetici. Con What If possiamo modificare le ipotesi. Il prossimo passo sarebbe verificare un modello su un reparto reale con il suo personale. Per WeAreProject, l’ipotesi è aggiungere al servizio di continuità un laboratorio d’esercitazione per team IT e produzione. Builder e PDF rendono il modello configurabile e il risultato discutibile in una riunione di verifica.»

### Copione per la demo dal vivo

| Durata indicativa | Azione e frase |
|---|---|
| 0:00–0:35 | Homepage e Academy. «Partiamo dalle dipendenze, perché lo stesso evento può avere effetti diversi su ogni linea». |
| 0:35–1:10 | Aprire **Esplora Cartiera Aurora** e selezionare A e C. «A ha bisogno di più servizi; C dipende soltanto dalla rete». |
| 1:10–1:55 | Aprire il simulatore, mostrare il pulsante **Tutorial** e applicare **Data center indisponibile**. «Una linea su tre resta operativa, per 5 t/h». |
| 1:55–2:45 | **Confronta le ripartenze**. Spiegare prima linea e ripristino completo, poi scegliere un KPI economico o produttivo. |
| 2:45–3:30 | **Panoramica** → **Riproduci** o tappa **Linea B**. Mostrare l’effetto della sequenza nel modellino. |
| 3:30–4:10 | **What If** oppure scenario **Backup indisponibile**. Mostrare che una diversa ipotesi produce un esito diverso, anche identico tra piani. |
| 4:10–4:40 | Dichiarare il perimetro della demo e proporre come passo successivo un pilot con dati autorizzati. |

Il caso **Data center indisponibile** è consigliato perché produce una conseguenza visibile, una prima ripartenza anticipata e un tempo completo identico. Permette di presentare il compromesso senza basarsi su un solo numero.

### Divisione proposta fra quattro persone

- **Nicolò Varisco.** Problema, nome, marchio e collegamento con l’Innovation Week.
- **Alessandro Seghezzi.** Academy, gemello digitale, ispirazione Mondi e mappa.
- **Gabriele Cattaneo.** Simulazione, sequenze, calcoli e variazione What If.
- **Mattia Riva.** Limiti, valore commerciale da verificare, validazione, roadmap e conclusione.

### Piano alternativo

Tenere la build e lo ZIP su due supporti. Prima della presentazione, provare avvio offline e scenario Data center. Se la schermata si blocca, aggiornare il browser oppure rilanciare il server e usare **Riavvia**. Se la demo interattiva non è disponibile, mostrare catture di homepage, cartiera in fermo e tabella di confronto. Usare la tabella del manuale e calcolare a voce `54 + 18,666… t` di produzione mancata per rendere trasparente il risultato. Dichiarare che le immagini rappresentano una simulazione registrata.

## Appendice B — Domande e risposte

| Domanda | Risposta |
|---|---|
| 1. Cos’è Restart Twin in una frase? | Un prototipo che mette in relazione interruzioni IT e ripartenza della produzione e confronta sequenze di ripristino. |
| 2. Chi lo userebbe? | Responsabili IT, OT, produzione e continuità durante la preparazione di esercitazioni. |
| 3. Cosa significa il logo? | L’intreccio rappresenta impianto fisico e modello digitale collegati. |
| 4. Perché una cartiera? | Tre linee con capacità e dipendenze diverse permettono di mostrare conseguenze leggibili di un fermo parziale. |
| 5. Che rapporto avete con Mondi? | Il caso pubblico di Duino è un’ispirazione di settore. Ogni dato della demo è inventato. |
| 6. Che rapporto avete con WeAreProject? | È il destinatario della presentazione. Le ipotesi di collaborazione sono proposte da valutare. |
| 7. Quale decisione aiuta a prendere? | Quale intervento anticipare, date dipendenze, risorse e priorità. |
| 8. Come modellate una dipendenza? | Un elenco di servizi richiesti per ciascun componente. |
| 9. Perché la C continua nel fermo Data center? | Richiede soltanto rete e l’evento lascia la rete disponibile. |
| 10. Cosa succede se la rete manca? | Le tre linee si fermano, i servizi dipendenti risultano irraggiungibili e la rete va ripristinata prima dei riavvii. |
| 11. Perché la B può ripartire prima del server? | Richiede rete e archiviazione. Dopo il ripristino dell’archiviazione e 25 minuti di riavvio può produrre. |
| 12. La A ha priorità alta. Perché parte dopo B? | Anticipare la B riduce di più il totale ponderato del fermo rispetto al ritardo aggiuntivo che ne deriva per A, con le ipotesi iniziali. |
| 13. Cosa definisce il piano «Priorità ai servizi»? | È una baseline che ordina gli interventi IT prima delle linee. Un runbook di un cliente potrebbe usare una baseline diversa. |
| 14. Usate IA? | Il prototipo produce risultati con una ricerca deterministica e formule. L’IA è una possibile estensione. |
| 15. È sempre più veloce il vostro piano? | Il suo obiettivo è la perdita ponderata. Tempo completo e prima ripartenza sono indicatori distinti. Nel caso backup i piani coincidono. |
| 16. Quanto pesa cambiare il prezzo per tonnellata? | La perdita monetaria scala con il prezzo. Nell’implementazione attuale il prezzo è un fattore comune positivo, quindi da solo non cambia l’ordine scelto. |
| 17. Perché servono le priorità? | Consentono di attribuire un peso maggiore al mancato output di una linea critica. |
| 18. Come tenete conto delle squadre? | Il planner impedisce sovrapposizioni sulla stessa squadra e rispetta i prerequisiti. |
| 19. Che succede se aumento le squadre? | Possono lavorare in parallelo su interventi compatibili. Le dipendenze continuano a vincolare l’inizio di ciascuna attività. |
| 20. Perché l’orizzonte è 12 ore? | È una finestra didattica comune ai due piani. Un impianto reale richiede un orizzonte concordato. |
| 21. Come stimate gli ordini in ritardo? | Convertiamo la produzione mancata dopo la soglia di ciascuna linea in ordini equivalenti, arrotondando per eccesso. |
| 22. La perdita stimata è una perdita contabile? | È il valore ipotetico della produzione mancata. Margini, penali e scorte richiederebbero altre informazioni. |
| 23. Come spiegate la parità di ripristino completo nel caso principale? | Con una squadra e i medesimi compiti, cambia l’ordine con cui tornano operative le linee. Il totale degli interventi rimane 405 minuti. |
| 24. Perché esiste uno scenario backup senza perdita? | Nel modello il backup protegge i dati, ma nessuna linea lo richiede per produrre. |
| 25. Il simulatore può fare un ripristino reale? | Esegue una simulazione locale e offre informazioni per discutere piani. |
| 26. Può rappresentare più eventi insieme? | L’interfaccia corrente esegue uno scenario alla volta. La combinazione di eventi richiederebbe altro lavoro. |
| 27. Il modello contiene un ERP o un PLC? | Il modello aggrega supervisione, lotti e ordini nei server. ERP, MES e PLC restano concetti di contesto. |
| 28. Come misurereste l’accuratezza sul campo? | Confrontando previsioni ed esiti di esercitazioni autorizzate e documentando gli errori delle stime. |
| 29. L’algoritmo scala a ogni fabbrica? | La ricerca degli ordini cresce rapidamente al crescere delle attività. Per modelli grandi andrebbe valutato un risolutore con vincoli e misurata la qualità degli esiti. |
| 30. Quali sono i maggiori costi commerciali? | Rilevazione delle dipendenze, integrazione, validazione e supporto. Le cifre richiedono pilot e preventivi. |
| 31. Come pensate di monetizzare? | Ipotesi di costo di onboarding più licenza e supporto per sito. Da verificare con clienti pilota. |
| 32. Come verificate che l’app funzioni offline? | Installiamo e compiliamo prima, poi serviamo la build locale con asset locali. Il motore lavora nel browser. |
| 33. Che dati salva l’Academy? | Gli identificativi dei moduli completati. Il tutorial salva un valore di completamento sullo stesso browser. |
| 34. Quale valore ha l’Academy per l’azienda? | Riduce il tempo necessario a capire gli scenari e dà a persone di ambiti diversi un vocabolario condiviso. |
| 35. Che rischio porta un modello errato? | Può suggerire priorità inadeguate. Per l’uso reale servono revisione delle dipendenze, incertezza esplicita e decisione umana. |
| 36. Qual è il passo successivo prioritario? | Validare le ipotesi su un reparto pilota prima di investire nell’integrazione o nell’IA. |


## Appendice C — Percorso Fase 2

Aprire **Presentazione Innovation Week**. Usare otto passaggi da circa 25–35 secondi. Mostrare il fermo con **Simula interruzione**, leggere il confronto e spiegare il valore stimato. Nel passaggio Builder, scegliere **Azienda manifatturiera**, aprire **Pressa di stampaggio** e mostrare da quale servizio dipende. In Academy, mostrare **Challenge Mode**, scegliere un livello e ordinare le attività disponibili. Usare il tasto Indietro del browser per riprendere la presentazione. **Ripristina demo** torna al punto di partenza.

Il PDF raggruppa sintesi per la direzione, parametri, grafici e cronologia. Le differenze riportate sono stime e servono a confrontare ipotesi. Challenge assegna un punteggio calcolato come produzione dell’utente divisa per la produzione del piano economico nelle prime 12 ore, moltiplicata per cento e arrotondata. L’architettura rende il calcolo disponibile come funzione TypeScript separata dall’interfaccia. Un futuro interprete potrebbe leggere l’input e i piani calcolati tramite un livello dedicato. Il prototipo calcola tutto localmente.
