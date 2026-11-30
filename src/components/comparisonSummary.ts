import { euros, minutes, referencePlanLabel } from '../simulation/engine'
import type { Plan } from '../simulation/engine'

export const firstRestart = (plan: Plan) => plan.restart ? minutes(plan.restart) : 'Nessun fermo'
export const estimatedValue = (plan: Plan) => euros(plan.loss)

export function comparisonSummary(traditional: Plan, proposed: Plan) {
  const timeChange = traditional.restart - proposed.restart
  const gap = Math.abs(timeChange)
  const elapsed = gap >= 60 && gap % 60 === 0 ? `${gap / 60} h` : minutes(gap)
  const valueChange = Math.round(traditional.loss) - Math.round(proposed.loss)
  const otherChanges = [
    traditional.full === proposed.full
      ? `Ripristino completo in ${minutes(proposed.full)} con entrambi i piani.`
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
