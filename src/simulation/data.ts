export type ServiceId = 'network' | 'storage' | 'servers' | 'backup'
export type LineId = 'line-a' | 'line-b' | 'line-c'
export type ComponentId = ServiceId | LineId
export type Priority = 1 | 2 | 3

export const services = [
  { id: 'network', name: 'Rete interna', duration: 65, dependencies: [], description: 'Collega i sistemi informatici alle tre linee di produzione.' },
  { id: 'storage', name: 'Archiviazione', duration: 115, dependencies: ['network'], description: 'Ospita le ricette di produzione e i dati di lavorazione.' },
  { id: 'servers', name: 'Server di fabbrica', duration: 85, dependencies: ['network', 'storage'], description: 'Gestiscono i lotti, gli ordini e la supervisione della cartiera.' },
  { id: 'backup', name: 'Servizio di backup', duration: 135, dependencies: ['network'], description: 'Mantiene una copia dei dati. Le linee possono ripartire mentre il servizio viene ripristinato.' },
] satisfies { id: ServiceId; name: string; duration: number; dependencies: ServiceId[]; description: string }[]

export const lines = [
  { id: 'line-a', name: 'Linea A', product: 'Carta da imballaggio', rate: 12, duration: 45, due: 150, tonsPerOrder: 6, dependencies: ['network', 'storage', 'servers'], priority: 3 },
  { id: 'line-b', name: 'Linea B', product: 'Bobine industriali', rate: 8, duration: 25, due: 105, tonsPerOrder: 4, dependencies: ['network', 'storage'], priority: 2 },
  { id: 'line-c', name: 'Linea C', product: 'Carta tecnica', rate: 5, duration: 60, due: 110, tonsPerOrder: 2.5, dependencies: ['network'], priority: 1 },
] satisfies { id: LineId; name: string; product: string; rate: number; duration: number; due: number; tonsPerOrder: number; dependencies: ServiceId[]; priority: Priority }[]

export const scenarios = [
  { id: 'datacenter', name: 'Data center indisponibile', short: 'Data center', description: 'I servizi della sala server risultano indisponibili. La rete interna resta attiva.', failed: ['storage', 'servers', 'backup'] },
  { id: 'it', name: 'Interruzione dei servizi IT', short: 'Servizi IT', description: 'Si ferma la supervisione degli ordini. Le linee che non dipendono dai server restano attive.', failed: ['servers'] },
  { id: 'backup', name: 'Backup indisponibile', short: 'Backup', description: 'La copia dei dati risulta indisponibile. La produzione può proseguire.', failed: ['backup'] },
  { id: 'network', name: 'Guasto della rete interna', short: 'Rete interna', description: 'Le linee perdono la connessione. Dopo il ripristino della rete, ciascuna richiede una procedura di riavvio.', failed: ['network'] },
  { id: 'storage', name: 'Archivio di produzione indisponibile', short: 'Archivio', description: 'Ricette e dati di lavorazione sono indisponibili. La linea C rimane operativa.', failed: ['storage'] },
  { id: 'combined', name: 'Fermo dei servizi e del backup', short: 'Servizi e backup', description: 'I server di fabbrica e il servizio di backup sono fermi contemporaneamente.', failed: ['servers', 'backup'] },
] as const satisfies readonly { id: string; name: string; short: string; description: string; failed: readonly ServiceId[] }[]

export type ScenarioId = typeof scenarios[number]['id']
export type Parameters = {
  durationPercent: number
  euroPerTon: number
  teams: number
  priorities: Record<LineId, Priority>
}
export const defaults: Parameters = {
  durationPercent: 100, euroPerTon: 680, teams: 1,
  priorities: { 'line-a': 3, 'line-b': 2, 'line-c': 1 },
}
export const horizon = 12 * 60
export const factoryRate = lines.reduce((total, line) => total + line.rate, 0)
