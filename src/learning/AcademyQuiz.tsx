import { useInterfaceLanguage } from '../components/LanguageProvider'
import { useState } from 'react'

const questions = [
  { title: 'Che cosa rappresenta il gemello digitale?', options: ['Un modello della fabbrica e delle sue dipendenze', 'Un elenco di clienti'], answer: 0 },
  { title: 'Perché una linea può restare ferma anche quando torna la rete?', options: ['Perché la produzione non dipende da altri sistemi', 'Perché può aspettare un servizio o il proprio riavvio'], answer: 1 },
  { title: 'Che cosa indica il valore della produzione mancata?', options: ['Una stima basata su quantità e valore unitario', 'Il profitto effettivamente perso'], answer: 0 },
]

export function AcademyQuiz() {
  const { t } = useInterfaceLanguage()
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [name, setName] = useState('')
  const [notice, setNotice] = useState('')
  const score = questions.filter((question, index) => answers[index] === question.answer).length
  const complete = submitted && score === questions.length

  async function download() {
    try {
      const { makeAcademyCertificate } = await import('../workspace/report')
      makeAcademyCertificate(name.trim(), score, questions.length).save('Restart-Twin-Academy.pdf')
      setNotice('Attestato generato.')
    } catch {
      setNotice('Non è stato possibile generare il PDF.')
    }
  }

  return <section className="panel work-panel" aria-labelledby="academy-quiz-title">
    <h3 id="academy-quiz-title">{t("Quiz finale")}</h3>
    <p>{t("Rispondi alle tre domande per scaricare l’attestato del percorso.")}</p>
    <form className="academy-quiz" onSubmit={event => { event.preventDefault(); setSubmitted(true) }}>
      {questions.map(({ title, options, answer }, index) => <fieldset key={title}>
        <legend>{t(title)}</legend>
        {options.map((option, value) => <label className="check-inline" key={option}>
          <input type="radio" name={`academy-question-${index}`} checked={answers[index] === value} onChange={() => { setAnswers(previous => ({ ...previous, [index]: value })); setSubmitted(false) }} required/>
          {t(option)}
        </label>)}
        {submitted && answers[index] !== answer && <p>{t("Ripassa il modulo e prova un’altra risposta.")}</p>}
      </fieldset>)}
      <button className="button button-primary">{t("Verifica le risposte")}</button>
    </form>
    {submitted && <p role="status">{t('{count} risposte corrette su {total}.', { count: score, total: questions.length })}</p>}
    {complete && <label>{t("Nome da stampare nell’attestato")}<input value={name} maxLength={70} onChange={event => setName(event.target.value)}/></label>}
    {complete && <button className="button button-outline" disabled={!name.trim()} onClick={() => void download()}>{t("Scarica attestato PDF")}</button>}
    {notice && <p role="status">{t(notice)}</p>}
  </section>
}
