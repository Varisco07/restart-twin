import { euros, minutes, referencePlanLabel } from '../simulation/engine'
import type { Plan } from '../simulation/engine'

export const firstRestart = (plan: Plan) => plan.restart ? minutes(plan.restart) : 'Nessun fermo'
export const estimatedValue = (plan: Plan) => euros(plan.loss)

export function restartHeadline(reference: Plan, selected: Plan) {
  if (!reference.restart && !selected.restart) return 'Cosa succede alla produzione?'
  const difference = reference.restart - selected.restart
  if (difference < 0) return 'Il piano di riferimento riparte prima'
  if (difference === 0) return 'La prima linea riparte allo stesso tempo'

  const hours = Math.floor(difference / 60)
  const remainder = difference % 60
  const duration = [hours ? `${hours} ${hours === 1 ? 'ora' : 'ore'}` : '',
    remainder ? `${remainder} ${remainder === 1 ? 'minuto' : 'minuti'}` : ''].filter(Boolean).join(' e ')
  return `La prima linea riparte ${duration} prima`
}

export function comparisonSummary(traditional: Plan, proposed: Plan) {
  const timeChange = traditional.restart - proposed.restart
  const gap = Math.abs(timeChange)
  const elapsed = gap >= 60 && gap % 60 === 0 ? `${gap / 60} h` : minutes(gap)
  const valueChange = Math.round(traditional.loss) - Math.round(proposed.loss)
  const otherChanges = [
    traditional.full === proposed.full
      ? `Ripristino completo: ${minutes(proposed.full)} per entrambi i piani.`
      : `Ripristino completo: ${minutes(traditional.full)} con «${referencePlanLabel}», ${minutes(proposed.full)} con Restart Twin.`,
  ]
  if (traditional.lateOrders !== proposed.lateOrders) {
    otherChanges.push(`Ordini a rischio: ${traditional.lateOrders} con «${referencePlanLabel}», ${proposed.lateOrders} con Restart Twin.`)
  }
  return {
    restart: {
      traditional: firstRestart(traditional),
      proposed: firstRestart(proposed),
      change: !traditional.restart && !proposed.restart ? 'Nessuna linea si ferma con entrambi i piani.'
        : timeChange === 0 ? 'La prima linea riparte allo stesso tempo con entrambi i piani.'
        : `${elapsed} ${timeChange > 0 ? 'prima' : 'dopo'} con Restart Twin.`,
      trend: timeChange > 0 ? 'better' : timeChange < 0 ? 'worse' : 'even',
    },
    value: {
      traditional: estimatedValue(traditional),
      proposed: estimatedValue(proposed),
      change: valueChange === 0 ? 'Stesso valore stimato per entrambi i piani.' : `${euros(Math.abs(valueChange))} in ${valueChange > 0 ? 'meno' : 'più'} con Restart Twin.`,
      trend: valueChange > 0 ? 'better' : valueChange < 0 ? 'worse' : 'even',
    },
    otherChanges,
  }
}
