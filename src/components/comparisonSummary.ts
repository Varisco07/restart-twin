import { euros, minutes, referencePlanLabel } from '../simulation/engine'
import type { Plan } from '../simulation/engine'

export const firstRestart = (plan: Plan) => plan.restart ? minutes(plan.restart) : 'Nessun fermo'
export const estimatedValue = (plan: Plan) => euros(plan.loss)

export function restartHeadline(reference: Plan, selected: Plan, english = false) {
  if (english) {
    const difference = reference.restart - selected.restart
    if (!reference.restart && !selected.restart) return 'What happens to production?'
    if (difference < 0) return 'The baseline plan restarts first'
    if (difference === 0) return 'The first line restarts at the same time'
    return `The first line restarts ${minutes(difference)} earlier`
  }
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

export function comparisonSummary(traditional: Plan, proposed: Plan, english = false) {
  const timeChange = traditional.restart - proposed.restart
  const gap = Math.abs(timeChange)
  const elapsed = gap >= 60 && gap % 60 === 0 ? `${gap / 60} h` : minutes(gap)
  const valueChange = Math.round(traditional.loss) - Math.round(proposed.loss)
  if (english) {
    const baseline = 'Services first'
    const complete = traditional.full === proposed.full
      ? `Full recovery: ${minutes(proposed.full)} for both plans.`
      : `Full recovery: ${minutes(traditional.full)} with ${baseline}, ${minutes(proposed.full)} with Restart Twin.`
    const otherChanges = [complete]
    if (traditional.lateOrders !== proposed.lateOrders) {
      otherChanges.push(`Orders at risk: ${traditional.lateOrders} with ${baseline}, ${proposed.lateOrders} with Restart Twin.`)
    }
    const displayRestart = (plan: Plan) => plan.restart ? minutes(plan.restart) : 'No stoppage'
    return {
      restart: {
        traditional: displayRestart(traditional),
        proposed: displayRestart(proposed),
        change: !traditional.restart && !proposed.restart ? 'Both plans keep all lines producing.'
          : timeChange === 0 ? 'The first line restarts at the same time under both plans.'
          : `${elapsed} ${timeChange > 0 ? 'earlier' : 'later'} with Restart Twin.`,
        trend: timeChange > 0 ? 'better' : timeChange < 0 ? 'worse' : 'even',
      },
      value: {
        traditional: estimatedValue(traditional),
        proposed: estimatedValue(proposed),
        change: valueChange === 0 ? 'Same estimated value under both plans.'
          : `${euros(Math.abs(valueChange))} ${valueChange > 0 ? 'less' : 'more'} with Restart Twin.`,
        trend: valueChange > 0 ? 'better' : valueChange < 0 ? 'worse' : 'even',
      },
      otherChanges,
    }
  }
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
