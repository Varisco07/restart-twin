import { useInterfaceLanguage } from '../components/LanguageProvider'
import { Cpu, Factory as FactoryIcon, Plus, Settings2, Trash2 } from 'lucide-react'
import type { AssetKind, Factory, FactoryAsset } from '../simulation/model'
import { hasCycle, kindLabel, maxAssets } from '../simulation/model'
import { newAsset } from './templates'

const addOptions = [{ kind:'line', label:'Linea', icon:FactoryIcon }, { kind:'machine', label:'Macchinario', icon:Settings2 }, { kind:'service', label:'Servizio IT', icon:Cpu }] as const

export function AssetEditor({ factory, active, onActive, onChange, onNotice }: {
  factory: Factory; active: string; onActive: (id: string) => void; onChange: (factory: Factory) => void; onNotice: (message: string) => void
}) {
  const { t } = useInterfaceLanguage()
  const asset = factory.assets.find(item => item.id === active) ?? factory.assets[0]
  function insert(kind: AssetKind) {
    const item = newAsset(kind)
    onChange({ ...factory, assets: [...factory.assets, item] })
    onActive(item.id)
    onNotice('')
  }
  function update(change: Partial<FactoryAsset>) {
    const assets = factory.assets.map(item => item.id === asset.id ? { ...item, ...change } : item)
    if (hasCycle(assets)) {
      onNotice('Questo collegamento creerebbe un ciclo. Mantieni un ordine che consenta a ogni componente di ripartire.')
      return
    }
    onNotice('')
    onChange({ ...factory, assets })
  }
  function remove() {
    const assets = factory.assets.filter(item => item.id !== asset.id).map(item => ({ ...item, dependencies: item.dependencies.filter(id => id !== asset.id) }))
    onChange({ ...factory, assets })
    onActive(assets[0]?.id ?? '')
  }
  return <div className="editor-flow">
    <div className="work-row"><p>{t("Componenti della fabbrica")}</p><small>{factory.assets.length} / {maxAssets} {t("componenti")}</small></div>
    <div className="work-actions">{addOptions.map(({ kind, label, icon: Icon }) => <button key={kind} className="button button-outline" type="button" disabled={factory.assets.length >= maxAssets} onClick={() => insert(kind)}><Icon size={17}/><Plus size={12}/> {t(label)}</button>)}</div>
    {asset && <div className="editor-split">
      <div className="asset-list" aria-label={t("Componenti della fabbrica")}>{factory.assets.map(item => <button type="button" key={item.id} aria-pressed={item.id === asset.id} onClick={() => { onActive(item.id); onNotice('') }}><span>{t(item.name || 'Componente da nominare')}</span><small>{t(kindLabel[item.kind])}</small></button>)}</div>
      <div className="asset-fields" key={asset.id}>
        <label>{t("Nome del componente")}<input type="text" value={asset.name} maxLength={60} onChange={event => update({ name: event.target.value })}/></label>
        <details className="sim-disclosure"><summary>{t("Ripristino, capacità e dipendenze")}</summary>
          <div className="work-fields"><label>{t("Tempo di ripristino (min)")}<input type="number" min="1" max="720" value={asset.duration || ''} onChange={event => update({ duration: Number(event.target.value) })}/></label>
          <label>{t("Importanza")}<select value={asset.priority} onChange={event => update({ priority: Number(event.target.value) as FactoryAsset['priority'] })}><option value="1">{t("Bassa")}</option><option value="2">{t("Media")}</option><option value="3">{t("Alta")}</option></select></label></div>
          {asset.kind === 'line' && <label>{t('Capacità ({unit}/ora)', { unit: factory.unit || t('unità') })}<input type="number" min=".01" max="100000" step="any" value={asset.rate || ''} onChange={event => update({ rate: Number(event.target.value) })}/></label>}
          {factory.assets.length > 1 && <fieldset className="work-checks"><legend>{t("Deve attendere il ripristino di")}</legend>{factory.assets.filter(item => item.id !== asset.id).map(item => <label key={item.id}><input type="checkbox" checked={asset.dependencies.includes(item.id)} onChange={event => update({ dependencies: event.target.checked ? [...asset.dependencies, item.id] : asset.dependencies.filter(id => id !== item.id) })}/>{t(item.name || 'Componente da nominare')}</label>)}</fieldset>}
          {asset.kind === 'line' && <details><summary>{t("Parametri avanzati per la stima dei ritardi")}</summary><div className="work-fields"><label>{t("Soglia di ritardo (min)")}<input type="number" min="0" max="720" value={asset.due} onChange={event => update({ due: Number(event.target.value) })}/></label><label>{t("Unità per ordine")}<input type="number" min=".01" max="100000" step="any" value={asset.unitsPerOrder || ''} onChange={event => update({ unitsPerOrder: Number(event.target.value) })}/></label></div></details>}
        </details>
        <button type="button" className="text-link" onClick={remove}><Trash2 size={16}/> {t("Rimuovi componente")}</button>
      </div>
    </div>}
  </div>
}
