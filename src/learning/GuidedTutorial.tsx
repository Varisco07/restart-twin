import { useInterfaceLanguage } from '../components/LanguageProvider'
import { BookOpen, Check } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { tutorialSteps } from './tutorial'
import './tutorial.css'

type Box = { top: number; left: number; width: number; height: number }
type Layout = { target?: Box; card: Box; maxHeight: number }

export function GuidedTutorial({ step, canAdvance, previouslyCompleted, impact, onBack, onNext, onSkip }: {
  step: number; canAdvance: boolean; previouslyCompleted: boolean; impact: string
  onBack: () => void; onNext: () => void; onSkip: () => void
}) {
  const { t } = useInterfaceLanguage()
  const entry = tutorialSteps[step]
  const card = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [layout, setLayout] = useState<Layout>()
  const [atControl, setAtControl] = useState(false)
  const action = 'action' in entry ? entry.action : undefined
  const last = step === tutorialSteps.length - 1

  function focusControl() {
    const element = document.querySelector<HTMLElement>(`[data-tutorial="${entry.target}"]`)
    element?.scrollIntoView({ block: 'start', behavior: 'instant' })
    element?.focus({ preventScroll: true })
    setAtControl(true)
  }

  useLayoutEffect(() => {
    const target = document.querySelector<HTMLElement>(`[data-tutorial="${entry.target}"]`)
    const panel = card.current
    if (!panel) return
    let frame = 0
    const margin = 10
    const gap = 13

    function measure() {
      const width = document.documentElement.clientWidth
      const height = window.visualViewport?.height ?? window.innerHeight
      const header = document.querySelector('.sim-header')?.getBoundingClientRect()
      const footer = document.querySelector('.sim-footer')?.getBoundingClientRect()
      const minTop = Math.max(margin, header ? Math.min(header.bottom + 5, 68) : margin)
      const maxBottom = Math.min(height - margin, footer?.top ?? height)
      const cardWidth = Math.min(350, width - 2 * margin)
      let cardLimit = Math.min(390, height * .67, maxBottom - minTop - margin)
      let cardHeight = Math.min(cardLimit, panel!.scrollHeight + 2)
      const rect = target?.getBoundingClientRect()
      const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))
      const left = rect ? clamp(rect.left - 5, margin, width - margin) : 0
      const top = rect ? clamp(rect.top - 5, minTop, maxBottom) : 0
      const right = rect ? clamp(rect.right + 5, margin, width - margin) : 0
      const bottom = rect ? clamp(rect.bottom + 5, minTop, maxBottom) : 0

      const targetBox = rect && right > left && bottom > top ? { left, top, width: right - left, height: bottom - top } : undefined
      let cardLeft = clamp(left, margin, width - cardWidth - margin)
      let cardTop = maxBottom - cardHeight - margin
      if (targetBox) {
        if (right + gap + cardWidth < width - margin) {
          cardLeft = right + gap
          cardTop = top
        } else if (left - cardWidth - gap >= margin) {
          cardLeft = left - cardWidth - gap
          cardTop = top
        } else {
          const roomBelow = maxBottom - bottom - gap
          const roomAbove = top - gap - minTop
          const placeBelow = roomBelow >= cardHeight || roomBelow >= roomAbove
          const space = placeBelow ? roomBelow : roomAbove
          if (action && space >= 80) {
            cardLimit = Math.min(cardLimit, space)
            cardHeight = Math.min(cardHeight, cardLimit)
          }
          if (space >= cardHeight) cardTop = placeBelow ? bottom + gap : top - gap - cardHeight
        }
      } else {
        cardLeft = width - cardWidth - margin
      }

      setLayout({
        target: targetBox,
        maxHeight: cardLimit,
        card: { left: cardLeft, top: clamp(cardTop, minTop, maxBottom - cardHeight), width: cardWidth, height: cardHeight },
      })
    }

    function queueMeasure() {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(measure)
    }

    target?.scrollIntoView({ block: 'start', behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
    measure()
    const observer = new ResizeObserver(queueMeasure)
    observer.observe(panel)
    if (target) observer.observe(target)
    window.addEventListener('scroll', queueMeasure, true)
    window.addEventListener('resize', queueMeasure)
    window.visualViewport?.addEventListener('resize', queueMeasure)
    return () => {
      observer.disconnect()
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', queueMeasure, true)
      window.removeEventListener('resize', queueMeasure)
      window.visualViewport?.removeEventListener('resize', queueMeasure)
    }
  }, [entry.target, action])

  return <div className="tutorial-layer">
    <div className={layout?.target ? 'tutorial-spotlight' : 'tutorial-spotlight tutorial-shade'} style={layout?.target} aria-hidden="true"/>
    <aside className="tutorial-card" ref={card} style={layout ? { top: layout.card.top, left: layout.card.left, width: layout.card.width, maxHeight: layout.maxHeight } : undefined} aria-labelledby="tutorial-heading" aria-describedby="tutorial-description">
      <div className="tutorial-meta"><span><BookOpen size={16}/> {t("Tutorial guidato")}</span><span>{step + 1} / {tutorialSteps.length}</span></div>
      <progress value={step + 1} max={tutorialSteps.length} aria-label={t("Passaggio corrente con totale")}/>
      <h2 id="tutorial-heading" tabIndex={-1} ref={heading}>{t(entry.title)}</h2>
      <p id="tutorial-description">{t(entry.description)}{entry.target === 'impact' && ` ${impact}`}</p>
      {step === 0 && previouslyCompleted && <p className="tutorial-note"><Check size={15}/> {t("Tutorial già completato su questo dispositivo.")}</p>}
      {action && <button className="text-link tutorial-action" onClick={focusControl}>{t(atControl ? 'Raggiungi di nuovo' : 'Vai al controllo')} · {t(action)}</button>}
      <div className="tutorial-controls">
        <button className="button button-outline" onClick={onBack} disabled={step === 0}>{t("Indietro")}</button>
        <button className="button button-primary" onClick={onNext} disabled={!canAdvance}>{t(last ? 'Termina tutorial' : 'Avanti')}</button>
      </div>
      <button className="text-link tutorial-skip" onClick={onSkip}>{t("Salta tutorial")}</button>
    </aside>
  </div>
}
