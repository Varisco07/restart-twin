import { jsPDF } from 'jspdf'
import regularFont from './fonts/RestartReportSans-Regular.ttf?inline'
import boldFont from './fonts/RestartReportSans-Bold.ttf?inline'
import { capacityAt, decimal, euros, evaluatedPlanDescription, goals, minutes, referencePlanLabel, outcome, planRun } from '../simulation/engine'
import type { Goal } from '../simulation/engine'
import { kindLabel, validateRun } from '../simulation/model'
import type { RunInput } from '../simulation/model'
import { horizon } from '../simulation/data'

const paper = [16, 18, 22] as const
const muted = [78, 95, 118] as const
const blue = [32, 98, 222] as const
const teal = [0, 143, 127] as const
const maxWidth = 174
const unitValue = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 })

function createDocument() {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  doc.addFileToVFS('regular.ttf', regularFont.split(',')[1])
  doc.addFileToVFS('bold.ttf', boldFont.split(',')[1])
  doc.addFont('regular.ttf', 'report', 'normal')
  doc.addFont('bold.ttf', 'report', 'bold')
  return doc
}

export function makeAcademyCertificate(name: string, score: number, total: number) {
  const doc = createDocument()
  doc.setFont('report', 'bold').setFontSize(28).setTextColor(...blue)
  doc.text('Restart Twin Academy', 18, 30)
  doc.setFontSize(19).setTextColor(...paper)
  doc.text('Attestato di completamento', 18, 52)
  doc.setFont('report', 'normal').setFontSize(14)
  doc.text(doc.splitTextToSize(name, maxWidth), 18, 72)
  doc.text(`Quiz finale completato · ${score}/${total}`, 18, 105)
  doc.setFontSize(11).setTextColor(...muted)
  doc.text('Percorso dimostrativo · Innovation Week', 18, 119)
  doc.text('Attestato di partecipazione al percorso formativo.', 18, 127)
  return doc
}

export function makeReport(input: RunInput, goal: Goal) {
  const problem = validateRun(input)
  if (problem || !Object.hasOwn(goals, goal)) throw new Error(problem ?? 'Obiettivo del report non valido.')
  const doc = createDocument()
  const { factory, event } = input
  const plans = planRun(input)
  const selected = plans[goal]
  const explanation = outcome(plans.traditional, selected, goal)
  const compared = [plans.traditional, selected]
  let y = 0
  let chapter = 'Sintesi per la direzione'

  function start(title: string, next = true) {
    chapter = title
    if (next) doc.addPage()
    doc.setFillColor(...paper)
    doc.rect(0, 0, 210, 30, 'F')
    doc.setFillColor(...teal)
    doc.rect(0, 30, 210, 1.2, 'F')
    doc.setTextColor(245, 247, 250)
    doc.setFont('report', 'bold')
    doc.setFontSize(17)
    doc.text('RESTART TWIN', 18, 15)
    doc.setFontSize(9)
    doc.setFont('report', 'normal')
    doc.text('REPORT DI SIMULAZIONE / AMBIENTE SINTETICO', 18, 23)
    y = 41
    paragraph(title, 16, true)
    y += 2
  }

  function paragraph(value: string, size = 10, bold = false) {
    doc.setFont('report', bold ? 'bold' : 'normal')
    doc.setFontSize(size)
    const normalized = value.normalize('NFC').replace(/[→–—]/g, '-').replace(/[’‘]/g, "'").replace(/[…]/g, '...').replace(/[^\x20-\x7e\xa0-\xff€]/gu, '?')
    const lines: string[] = doc.splitTextToSize(normalized, maxWidth)
    const lineHeight = size * .45
    for (const line of lines) {
      if (y + lineHeight > 275) start(chapter)
      doc.setFont('report', bold ? 'bold' : 'normal')
      doc.setFontSize(size)
      const [r, g, b] = bold ? paper : muted
      doc.setTextColor(r, g, b)
      doc.text(line, 18, y)
      y += lineHeight
    }
    y += 2
  }

  function row(label: string, values: string[]) {
    doc.setFontSize(9)
    doc.setFont('report', 'normal')
    doc.setTextColor(...paper)
    doc.text(label, 20, y)
    values.forEach((value, index) => doc.text(value, 138 + 53 * index, y, { align: 'right' }))
    doc.setDrawColor(215, 223, 233)
    doc.line(18, y + 2, 192, y + 2)
    y += 8
  }

  function financialChart() {
    paragraph('Produzione mancata stimata nelle prime 12 h', 11, true)
    const maximum = Math.max(1, ...compared.map(plan => plan.loss))
    for (const [index, plan] of compared.entries()) {
      doc.setFontSize(9)
      doc.setTextColor(...paper)
      doc.text(index ? 'Restart Twin' : referencePlanLabel, 18, y + 3.5)
      const [r, g, b] = index ? teal : blue
      doc.setFillColor(r, g, b)
      if (plan.loss) doc.roundedRect(60, y, 103 * plan.loss / maximum, 4.5, 1, 1, 'F')
      doc.text(euros(plan.loss), 192, y + 3.5, { align: 'right' })
      y += 9
    }
  }

  function capacityChart() {
    paragraph(`Capacità produttiva nel tempo (${factory.unit}/ora)`, 11, true)
    const width = 142
    const x = 40
    const base = y + 44
    const maximum = Math.max(plans.traditional.full, selected.full)
    const rate = capacityAt(undefined, 0, factory.assets)
    const px = (time: number) => x + width * time / maximum
    const py = (capacity: number) => base - 37 * capacity / rate
    doc.setLineWidth(.25)
    doc.setFontSize(8)
    doc.setTextColor(...muted)
    for (const tick of [0, .5, 1]) {
      doc.setDrawColor(212, 222, 233)
      doc.line(x, py(tick * rate), x + width, py(tick * rate))
      doc.text(decimal(tick * rate), x - 3, py(tick * rate) + 1, { align: 'right' })
      doc.text(`${Math.round(maximum * tick)} min`, px(maximum * tick), base + 6, { align: 'center' })
    }
    for (const [index, plan] of compared.entries()) {
      const [r, g, b] = index ? teal : blue
      doc.setDrawColor(r, g, b)
      doc.setLineWidth(.8)
      if (index === 0) doc.setLineDashPattern([2, 1.2], 0)
      let time = 0
      let last = capacityAt(plan, 0, factory.assets)
      const moments = [...new Set(plan.steps.map(step => step.end))].sort((a, b) => a - b)
      for (const moment of moments) {
        const next = capacityAt(plan, moment, factory.assets)
        doc.line(px(time), py(last), px(moment), py(last))
        if (next !== last) doc.line(px(moment), py(last), px(moment), py(next))
        time = moment
        last = next
      }
      if (time < maximum) doc.line(px(time), py(last), px(maximum), py(last))
      doc.setLineDashPattern([], 0)
    }
    y = base + 13
    paragraph(`Blu tratteggiato: ${referencePlanLabel}. Verde acqua: Restart Twin.`)
  }

  start('Sintesi per la direzione', false)
  paragraph(factory.name, 23, true)
  paragraph(event.name, 12, true)
  paragraph(`Report generato il ${new Intl.DateTimeFormat('it-IT', { dateStyle: 'long' }).format(new Date())} · Scenario dimostrativo`)
  paragraph(`Obiettivo selezionato: ${goals[goal].label}. ${evaluatedPlanDescription} ${explanation.reason}`)
  paragraph(explanation.financial, 11, true)
  paragraph(explanation.timing + ' ' + explanation.completion)
  y += 3
  row('Indicatore', [referencePlanLabel, 'Restart Twin'])
  row('Prima linea riavviata', compared.map(plan => plan.restart ? minutes(plan.restart) : 'Nessun fermo'))
  row('Ripristino completo', compared.map(plan => minutes(plan.full)))
  row('Produzione nelle prime 12 h', compared.map(plan => `${decimal(plan.output)} ${factory.unit}`))
  row('Ordini potenzialmente in ritardo', compared.map(plan => String(plan.lateOrders)))
  row('Valore stimato della produzione mancata', compared.map(plan => euros(plan.loss)))
  y += 6
  financialChart()
  y += 3
  paragraph('Indicazione per la prossima esercitazione', 11, true)
  paragraph(explanation.next)
  paragraph('Le cifre stimano il valore della produzione non realizzata. Profitto, costi di ripristino e danni effettivi richiedono dati aggiuntivi.')

  start('Scenario, parametri e capacità')
  paragraph(event.description)
  paragraph(`Squadre: ${factory.teams}. Valore per unità: ${unitValue.format(factory.euroPerUnit)} / ${factory.unit}. Durate: ${input.durationPercent}%. Finestra economica: ${horizon / 60} ore.`)
  paragraph('Componenti direttamente indisponibili', 11, true)
  paragraph(factory.assets.filter(asset => event.failed.includes(asset.id)).map(asset => asset.name).join(', '))
  capacityChart()
  paragraph('Dati dei componenti', 11, true)
  for (const asset of factory.assets) {
    paragraph(`${asset.name} - ${kindLabel[asset.kind]}. Ripristino base: ${asset.duration} min. Importanza: ${asset.priority}/3.${asset.kind === 'line' ? ` Capacità: ${decimal(asset.rate)} ${factory.unit}/h. Ritardi: soglia ${asset.due} min, ${decimal(asset.unitsPerOrder)} ${factory.unit}/ordine.` : ''}${asset.dependencies.length ? ` Dipende da: ${factory.assets.filter(item => asset.dependencies.includes(item.id)).map(item => item.name).join(', ')}.` : ''}`, 9)
  }

  start('Cronologia e ipotesi')
  for (const [index, plan] of compared.entries()) {
    paragraph(index ? 'Restart Twin' : referencePlanLabel, 12, true)
    for (const step of plan.steps) paragraph(`${minutes(step.start)} - ${minutes(step.end)}   /   Squadra ${step.team}   /   ${step.name}`, 9)
    y += 3
  }
  paragraph('Limiti del modello', 12, true)
  paragraph('Lo scenario e le durate sono ipotesi. Dopo il riavvio, ogni linea torna subito alla capacità nominale. La stima a 12 ore esclude scorte, arretrati recuperabili, margini, penali e spese. La ricerca confronta gli ordini compatibili con i prerequisiti usando la stessa regola di assegnazione delle squadre.')
  paragraph('Verifica con i responsabili quali dipendenze e durate riflettono i processi reali prima di usare un modello per decidere interventi.')
  const count = doc.getNumberOfPages()
  for (let page = 1; page <= count; page++) {
    doc.setPage(page)
    doc.setTextColor(...muted)
    doc.setFont('report', 'normal')
    doc.setFontSize(8)
    doc.text('Restart Twin / Innovation Week', 18, 287)
    doc.text(`${page} / ${count}`, 192, 287, { align: 'right' })
  }
  doc.setProperties({ title: `Restart Twin - ${factory.name}`, subject: 'Report dimostrativo', creator: 'Restart Twin' })
  return doc
}
