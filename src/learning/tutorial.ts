export const tutorialProgressKey = 'restart-twin.tutorial.completed.v1'

export const tutorialSteps = [
  { target: 'scenario', title: 'Scegli un guasto', description: 'Scegli un guasto dal menu. Per la prima prova puoi lasciare “Data center indisponibile”: vedrai fermarsi due linee.', action: 'Guasto simulato' },
  { target: 'start', title: 'Avvia la simulazione', description: 'Premi “Simula interruzione” per vedere quali linee si fermano.', action: 'Simula interruzione' },
  { target: 'impact', title: 'Guarda cosa si ferma', description: 'Leggi gli stati accanto ai nomi delle linee. La mappa usa gli stessi colori.' },
  { target: 'compare', title: 'Confronta le ripartenze', description: 'Apri il confronto per vedere quando le linee ripartono con i due piani.', action: 'Confronta le ripartenze' },
  { target: 'summary', title: 'Leggi il risultato', description: 'Confronta la prima ripartenza e il valore stimato della produzione mancata. Più sotto puoi aprire i dettagli o seguire il ripristino.' },
] as const

export function tutorialCanAdvance(step: number, simulated: boolean, compared: boolean) {
  const target = tutorialSteps[step]?.target
  return (target !== 'start' || simulated) && (target !== 'compare' || compared)
}
