import { useLanguage } from '../components/LanguageProvider'
import { interfaceEnglish } from '../components/interfaceEnglish'
import { RunResult } from './RunResult'
import { Workspace } from './Workspace'
import { readSharedRun } from './share'

export function SharedRun({ payload }: { payload?: string }) {
  const { language } = useLanguage()
  const t = language === 'en' ? interfaceEnglish : (text: string) => text
  const run = readSharedRun(payload)
  return <Workspace title={run?.input.factory.name ?? 'Scenario non disponibile'} subtitle="Simulazione condivisa tramite link.">
    {run ? <RunResult input={run.input} initialGoal={run.goal}/> : <div className="panel work-panel" role="alert">
      <p>{t('Il link è incompleto oppure i parametri non sono validi.')}</p>
      <a className="text-link" href="#/simulatore">{t('Apri il simulatore')}</a>
    </div>}
  </Workspace>
}
