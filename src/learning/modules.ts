import { Activity, Box, ChartNoAxesCombined, CirclePlay, Factory, Workflow } from 'lucide-react'

export const modules = [
  { id: 'scopri', title: 'Scopri Restart Twin', icon: Workflow, question: 'Un server online basta per ripartire?', summary: 'Il ritorno della produzione dipende dall’ordine e dal tempo di più interventi.' },
  { id: 'digital-twin', title: 'Il Digital Twin', icon: Box, question: 'Una fabbrica, due rappresentazioni.', summary: 'Il modello digitale rende visibili le relazioni da cui dipende la produzione.' },
  { id: 'cartiera-aurora', title: 'Esplora Cartiera Aurora', icon: Factory, question: 'Dentro la Cartiera Aurora.', summary: 'Le tre linee condividono la rete, ma dipendono da servizi diversi.' },
  { id: 'interruzione', title: 'Quando la produzione si ferma', icon: Activity, question: 'Segui gli effetti del fermo.', summary: 'Una parte della fabbrica può produrre ancora, oppure ripartire mentre altri servizi sono in ripristino.' },
  { id: 'funzionamento', title: 'Come funziona Restart Twin', icon: ChartNoAxesCombined, question: 'Stesse risorse, sequenze diverse.', summary: 'Il confronto aiuta a capire quali interventi anticipare, a partire dalle ipotesi inserite.' },
  { id: 'preparati', title: 'Preparati alla simulazione', icon: CirclePlay, question: 'Prendi il controllo.', summary: 'I risultati sono stime del modello dimostrativo e cambiano al variare delle ipotesi.' },
] as const

export type ModuleId = typeof modules[number]['id']
export const academyProgressKey = 'restart-twin.academy.completed.v1'

export function academyProgress(value: unknown): ModuleId[] {
  return Array.isArray(value) ? modules.filter(module => value.includes(module.id)).map(module => module.id) : []
}
