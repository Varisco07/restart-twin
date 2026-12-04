import { useInterfaceLanguage } from '../components/LanguageProvider'
import { RunResult } from './RunResult'
import { Workspace } from './Workspace'
import { readSharedRun } from './share'

export function SharedRun({ payload }: { payload?: string }) {
  const { t } = useInterfaceLanguage()
  const run = readSharedRun(payload)
  return <Workspace title={run?.input.factory.name ?? 'Scenario non disponibile'} subtitle="Simulazione condivisa tramite link.">
    {run ? <RunResult input={run.input} initialGoal={run.goal}/> : <div className="panel work-panel" role="alert">
      <p>{t('Il link è incompleto oppure i parametri non sono validi.')}</p>
      <a className="text-link" href="#/simulatore">{t('Apri il simulatore')}</a>
    </div>}
  </Workspace>
}
