import { demoInput } from '../simulation/model'
import type { AssetKind, Factory, FactoryAsset } from '../simulation/model'
import { recordId } from './storage'

export function newAsset(kind: AssetKind, name = '', id = recordId()): FactoryAsset {
  return { id, kind, name, duration: 30, priority: 2, dependencies: [], rate: 10, due: 120, unitsPerOrder: 5 }
}

const manufacturing = [
  { ...newAsset('service', 'Pianificazione ordini', 'planning'), duration: 55 },
  { ...newAsset('machine', 'Pressa di stampaggio', 'press'), duration: 85, dependencies: ['planning'] },
  { ...newAsset('line', 'Assemblaggio', 'assembly'), duration: 35, rate: 24, priority: 3, dependencies: ['press'] },
  { ...newAsset('line', 'Confezionamento', 'packing'), duration: 20, rate: 10, dependencies: ['planning'] },
] satisfies FactoryAsset[]

const logistics = [
  { ...newAsset('service', 'Gestione spedizioni', 'dispatch'), duration: 75 },
  { ...newAsset('machine', 'Smistatore', 'sorter'), duration: 50, dependencies: ['dispatch'] },
  { ...newAsset('line', 'Uscita standard', 'standard'), duration: 30, rate: 160, unitsPerOrder: 8, priority: 2, dependencies: ['sorter'] },
  { ...newAsset('line', 'Uscita urgente', 'express'), duration: 20, rate: 90, unitsPerOrder: 4, priority: 3, dependencies: ['dispatch'] },
] satisfies FactoryAsset[]

export const templates: { id: string; title: string; note: string; factory: Omit<Factory, 'id'> }[] = [
  { id: 'paper', title: 'Cartiera', note: 'Tre linee, rete condivisa e servizi della sala server.', factory: demoInput('datacenter').factory },
  { id: 'manufacturing', title: 'Azienda manifatturiera', note: 'Una pressa alimenta il reparto di assemblaggio.', factory: { name: 'Officina Aurora', unit: 'pezzi', euroPerUnit: 32, teams: 1, assets: manufacturing } },
  { id: 'logistics', title: 'Azienda di logistica', note: 'Uno smistatore e due flussi di uscita.', factory: { name: 'Hub Nord', unit: 'colli', euroPerUnit: 12, teams: 2, assets: logistics } },
  { id: 'empty', title: 'Da zero', note: 'Parti da una linea e aggiungi ciò che le serve.', factory: { name: 'La mia azienda', unit: 'pezzi', euroPerUnit: 10, teams: 1, assets: [newAsset('line', 'Linea 1', 'first')] } },
]

export function factoryFrom(template = templates[0]): Factory {
  return { ...structuredClone(template.factory), id: recordId() }
}
