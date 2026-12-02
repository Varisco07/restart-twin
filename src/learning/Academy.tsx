import { useLanguage } from '../components/LanguageProvider'
import { interfaceEnglish } from '../components/interfaceEnglish'
import { AcademyQuiz } from './AcademyQuiz'
import { AuroraImage } from '../components/AuroraImage'
import { BookOpen, Check, CirclePlay, GraduationCap, Map } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { SiteHeader } from '../components/SiteHeader'
import { SiteFooter } from '../components/SiteFooter'
import { academyProgress, academyProgressKey, modules } from './modules'
import type { ModuleId } from './modules'
import { readProgress, saveProgress } from './progress'
import { DigitalTwin, Discovery, FactoryExplorer, InterruptionStory, Preparation, StrategyExercise } from './AcademyExercises'
import '../components/simulator.css'
import './academy.css'

const exercises = [Discovery, DigitalTwin, FactoryExplorer, InterruptionStory, StrategyExercise, Preparation]

export default function Academy({ moduleId }: { moduleId: string }) {
  const { language } = useLanguage()
  const t = language === 'en' ? interfaceEnglish : (text: string) => text
  const index = Math.max(0, modules.findIndex(module => module.id === moduleId))
  const module = modules[index]
  const Exercise = exercises[index]
  const next = modules[index + 1]
  const [completed, setCompleted] = useState<ModuleId[]>(() => readProgress(academyProgressKey, [], academyProgress))
  const lesson = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!moduleId || module.id !== moduleId) return
    lesson.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    lesson.current?.focus({ preventScroll: true })
  }, [moduleId, module.id])

  function complete() {
    if (completed.includes(module.id)) return
    const updated = academyProgress([...completed, module.id])
    setCompleted(updated)
    saveProgress(academyProgressKey, updated)
  }

  return <div className="site academy">
    <SiteHeader page="academy"/>
    <main className="page-enter">
      <section className="academy-hero">
        <div className="site-width academy-hero-inner">
          <div>
            <span className="eyebrow section-label"><GraduationCap size={18}/> RESTART TWIN ACADEMY</span>
            <h1>{t('Capire il fermo.')}<br/><em>{t('Preparare la ripresa.')}</em></h1>
            <p>Esplora il gemello digitale della Cartiera Aurora e scopri come le scelte di ripristino cambiano la produzione.</p>
            <div className="academy-actions"><a className="button button-primary" href={`#/academy/${(modules.find(item => !completed.includes(item.id)) ?? modules[0]).id}`}><BookOpen size={17}/> {completed.length && completed.length < modules.length ? t('Riprendi il tour') : t('Inizia il tour guidato')}</a><a className="text-link" href="#/academy/cartiera-aurora"><Map size={16}/> {t('Esplora Cartiera Aurora')}</a><a className="text-link" href="#/challenge">Challenge Mode</a><a className="text-link" href="#/simulatore"><CirclePlay size={17}/> Apri simulatore</a></div>
          </div>
          <figure className="academy-hero-figure"><AuroraImage alt="Illustrazione della Cartiera Aurora"/><figcaption><span className="signal-dot"/> Cartiera Aurora · Ambiente sintetico</figcaption></figure>
        </div>
      </section>
      <div className="site-width academy-layout">
        <aside className="academy-rail">
          <div className="academy-progress"><div aria-live="polite"><strong>{t('Il tuo percorso')}</strong><span>{completed.length} / {modules.length}</span></div><progress value={completed.length} max={modules.length} aria-label="Moduli completati" /></div>
          <nav aria-label="Moduli Academy"><ol>{modules.map(({ id, title, icon: Icon }, position) => <li key={id}><a aria-current={id === module.id ? 'page' : undefined} href={`#/academy/${id}`}><Icon size={18}/><span>{title}</span>{completed.includes(id) ? <Check size={17} aria-label="Completato"/> : <small>{String(position + 1).padStart(2, '0')}</small>}</a></li>)}</ol></nav>
        </aside>
        <article ref={lesson} tabIndex={-1} className="academy-lesson">
          <header className="lesson-heading"><span className="eyebrow section-label">MODULO {String(index + 1).padStart(2, '0')} · {module.title}</span><h2>{module.question}</h2></header>
          <div className="lesson-body" key={module.id}><Exercise/></div>
          <aside className="lesson-summary"><Check size={20}/><div><strong>{t('Da ricordare')}</strong><p>{module.summary}</p></div></aside>
          <div className="lesson-footer">
            <button className="button button-outline" aria-disabled={completed.includes(module.id)} onClick={complete}><Check size={16}/> {completed.includes(module.id) ? t('Modulo completato') : t('Segna come completato')}</button>
            {next && <a className="button button-primary" href={`#/academy/${next.id}`}>{t('Modulo successivo')}</a>}
          </div>
          {!next && <AcademyQuiz/>}
          {!next && <div className="lesson-launch"><a className="button button-primary" href="#/simulatore/tutorial"><CirclePlay size={18}/> Inizia il tutorial guidato</a><a className="button button-outline" href="#/simulatore">Accedi direttamente al simulatore</a><a className="button button-outline" href="#/challenge">Metti alla prova le tue scelte</a></div>}
        </article>
      </div>
    </main>
    <SiteFooter language={language}/>
  </div>
}
