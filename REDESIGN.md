# Revisione Restart Twin

Il checkout di partenza conteneva già modifiche locali alla traduzione inglese. La revisione le incorpora e usa gli stessi dati sintetici e algoritmi di ripristino.

## Audit e piano

| Area | Scelta | Priorità | Impatto previsto | Rischio |
| --- | --- | --- | --- | --- |
| Home | IMPROVE | Alta | Valore e accesso al simulatore nel primo schermo | Basso |
| Caso Cartiera Aurora | ADD | Alta | Evidenza calcolata della differenza tra strategie | Basso |
| Navigazione | MOVE | Alta | Academy e Challenge sotto Risorse, simulatore raggiungibile direttamente | Medio |
| Control Room | IMPROVE | Alta | Modellino più leggibile senza cambiare scala temporale o stati | Basso |
| Confronto | ADD | Alta | Tre indicatori e timeline sulla stessa scala | Basso |
| Builder | SIMPLIFY | Alta | Riepilogo del caso prima dell’avvio, editor avanzato accessibile | Basso |
| Academy, Challenge, Storico e crediti | KEEP | Media | Percorsi e salvataggi disponibili | Basso |
| Report | IMPROVE | Media | Data di generazione e identificazione dello scenario dimostrativo | Basso |
| Protezioni e dati | VERIFY | Alta | Compatibilità con CSP, Firebase e validazione del modello | Medio |

## Prima e dopo

- **UI.** Il caso studio mostra una tabella essenziale e il modellino della Control Room ha più spazio.
- **UX.** La prima azione apre la Control Room. La guida si può aprire dall’interfaccia del simulatore e dalla parte finale della Home.
- **Comunicazione commerciale.** Il caso mostra che due ripristini completi della stessa durata possono avere costi stimati differenti.
- **Accessibilità.** Le timeline offrono una lista testuale con gli orari, fruibile da tastiera.
- **Prestazioni.** Restano i font locali e il caricamento separato del codice PDF. La homepage calcola il caso predefinito una volta per caricamento dell’app.
- **Affidabilità.** La timeline usa le scadenze dei piani effettivi. Le funzioni di salvataggio e le protezioni Firebase restano quelle del checkout di partenza.
- **Professionalità.** Il report riporta la data di generazione e mantiene la distinzione tra stima e danno effettivo.

## Roadmap

| Evoluzione | Valore | Complessità | Prerequisito | Rischio | Priorità | Compatibilità |
| --- | --- | --- | --- | --- | --- | --- |
| Raccomandazioni avanzate | Scelta spiegabile | Media | Criteri condivisi | Obiettivi conflittuali | Alta | Estensione del confronto |
| Incertezza sui tempi | Decisioni robuste | Media | Intervalli stimati | Falsa precisione | Alta | Input del motore |
| Simulazioni probabilistiche | Valutazione del rischio | Alta | Distribuzioni validate | Tempi di calcolo | Media | Motore con elaborazione separata |
| Importazione CSV | Configurazione più rapida | Media | Schema e validazione | Errori nei dati | Media | Builder |
| Guasti multipli nel tempo | Esercitazioni articolate | Alta | Eventi con orario | Dipendenze temporali | Media | Estensione del modello |
| Analisi ROI | Priorità d’investimento | Media | Costi verificati | Stime interpretate come risparmi | Bassa | Modulo separato |
| Sistemi industriali | Dati aggiornati | Alta | API e autorizzazioni | Accesso a dati operativi | Bassa | Richiede servizi e controlli dedicati |
| Collaborazione | Revisioni condivise | Alta | Identità e permessi | Riservatezza | Bassa | Richiede persistenza condivisa |
| Assistente intelligente | Spiegazioni in linguaggio naturale | Alta | Valutazione e dati autorizzati | Risposte imprecise | Bassa | Livello separato dal motore |

## Misure e limiti

Il JavaScript principale passa da 112,49 a 126,84 kB gzip rispetto al commit `d14114d`. Il confronto include la traduzione inglese già in lavorazione nel checkout e i componenti del redesign. Il CSS passa da 13,64 a 13,95 kB gzip. Le misure sono quelle di Vite e non equivalgono a tempi di caricamento percepiti.

Il redesign del Builder è incrementale. La configurazione resta in tre passaggi con impostazioni avanzate espandibili. La Control Room distingue nel dettaglio selezionato i componenti in coda e quelli bloccati, mostra il tempo previsto e le linee collegate, e permette di regolare la velocità della riproduzione da 0,5× a 2×. Il confronto mostra le differenze percentuali quando il valore di riferimento è positivo e i valori differiscono. I PDF restano in italiano. Le verifiche browser sono emulazioni Chromium, incluse le interazioni touch. Restano da verificare Safari su iPad reale, a11y manuale con lettore di schermo e i tempi di caricamento sul dispositivo di presentazione.

## Avvio su Windows

Da Prompt dei comandi, nella cartella del repository che contiene `package.json`:

```bat
npm ci
npm run dev
```

Per ricostruire e controllare il rilascio, sempre dalla radice:

```bat
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:browser
type dist\version.json
```

Per un futuro rilascio autorizzato, usa la stessa directory `dist` verificata:

```bat
npx --yes firebase-tools login:list
npx --yes firebase-tools deploy --only hosting --project restart-twin
curl.exe -fsS https://restart-twin.web.app/version.json
```
