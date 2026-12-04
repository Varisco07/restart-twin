import { useInterfaceLanguage } from './LanguageProvider'
import { lines, services } from '../simulation/data'
import type { ComponentId } from '../simulation/data'
import { statusAt } from '../simulation/engine'
import type { Plan } from '../simulation/engine'

const project = (x: number, y: number, z = 0) => [287 + x * .94 - y * .76, 55 + x * .32 + y * .47 - z]
const points = (...vertices: number[][]) => vertices.map(vertex => project(vertex[0], vertex[1], vertex[2]).join(',')).join(' ')
const colors = { online: '#42e2c4', recovery: '#fbb858', offline: '#ff747f' }
export const statusLabel = { online: 'Operativo', recovery: 'In ripristino', offline: 'Indisponibile' }

function Cuboid({ x, y, w, d, h, z = 0, colors = ['#32455e', '#202e43', '#172337'], stroke = '#53718d' }: {
  x: number; y: number; w: number; d: number; h: number; z?: number; colors?: string[]; stroke?: string
}) {
  return <g stroke={stroke} strokeWidth=".65" strokeLinejoin="round">
    <polygon points={points([x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h])} fill={colors[1]}/>
    <polygon points={points([x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h])} fill={colors[2]}/>
    <polygon points={points([x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h])} fill={colors[0]}/>
  </g>
}

function Roller({ x, y }: { x: number; y: number }) {
  const [cx, cy] = project(x, y + 19, 17)
  const [backX, backY] = project(x, y, 17)
  return <g>
    <path d={`M${backX - 8} ${backY - 3} L${cx - 8} ${cy - 3} L${cx + 8} ${cy + 3} L${backX + 8} ${backY + 3} Z`} fill="url(#paper-roll)"/>
    <ellipse cx={cx} cy={cy} rx="8.5" ry="10" transform={`rotate(-16 ${cx} ${cy})`} fill="#c5d7e3" stroke="#e2edf1" strokeWidth="1"/>
    <ellipse cx={cx} cy={cy} rx="3.2" ry="4.2" fill="#5b758e"/>
  </g>
}

function Rack({ x, variant }: { x: number; variant: number }) {
  return <g>{[0, 15, 30].map(offset => <g key={offset}>
    <Cuboid x={x + offset} y={20} w={12} d={26} h={26 + variant * 3}/>
    {[5, 11, 17].map(height => <polyline key={height} points={points([x+offset+2,46,height],[x+offset+10,46,height])} stroke="#66b7e3" strokeWidth="1"/>)}
  </g>)}</g>
}

function MachineLine({ y, variant, light }: { y: number; variant: number; light: string }) {
  return <g>
    <Cuboid x={42} y={y} w={351} d={36} h={4} colors={['#203c4c','#182834','#101c2b']} stroke={light}/>
    <Cuboid x={76} y={y+9} w={283} d={19} h={7} z={4} colors={['#536a7b','#2c4253','#263542']}/>
    {[90, 109, 128, 147, 166, 185, 204, 223, 242, 261, 280, 299, 318, 337].map(x =>
      <polyline key={x} points={points([x,y+10,11],[x,y+27,11])} stroke="#7893a3" strokeWidth="1"/>
    )}
    <Cuboid x={55} y={y+4} w={27} d={26} h={20} z={4} />
    {[113, 226 + variant * 10, 338].map(x => <Roller key={x} x={x} y={y+8}/>)}
    {[145 + variant * 12, 264].map(x => <g key={x}>
      <Cuboid x={x} y={y+4} w={38} d={29} h={23} z={4} colors={['#577389','#2b455a','#223748']}/>
      <Cuboid x={x+5} y={y+8} w={27} d={16} h={4} z={27} />
      <polyline points={points([x+4,y+33,18],[x+32,y+33,18])} stroke={light} strokeWidth="2"/>
    </g>)}
    <Cuboid x={363} y={y+5} w={19} d={25} h={13} z={4}/>
    <polyline points={points([52,y+36,4],[386,y+36,4])} stroke={light} strokeOpacity=".7" strokeWidth="1.3"/>
  </g>
}

export function FactoryMap({ plan, minute, selected, onSelect, connections }: {
  plan?: Plan; minute: number; selected: ComponentId; onSelect: (id: ComponentId) => void; connections: boolean
}) {
  const { t } = useInterfaceLanguage()
  const servicePositions = [52, 151, 250, 349]
  const linePositions = [86, 142, 198]
  function interactive(id: ComponentId, name: string) {
    return {
      className: 'map-object',
      role: 'button',
      tabIndex: 0,
      'aria-pressed': selected === id,
      'aria-label': `${t(name)}, ${t(statusLabel[statusAt(plan, id, minute)])}`,
      onClick: () => onSelect(id),
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(id)
        }
      },
    }
  }

  return <svg className="factory-map" viewBox="35 2 680 346" aria-label={t("Modellino isometrico interattivo della Cartiera Aurora")}>
    <defs>
      <linearGradient id="factory-floor" x1="0" x2="1" y2="1"><stop stopColor="#1d3248"/><stop offset="1" stopColor="#121e2e"/></linearGradient>
      <linearGradient id="paper-roll" x2="1" y2="1"><stop stopColor="#819dae"/><stop offset=".55" stopColor="#d8e4e9"/><stop offset="1" stopColor="#7291a7"/></linearGradient>
    </defs>
    <Cuboid x={0} y={0} w={432} d={256} h={12} z={-12} colors={['url(#factory-floor)', '#122235', '#0f1a2c']} stroke="#37516f"/>
    {Array.from({ length: 22 }, (_, i) => <polyline key={i} points={points([i*20,0],[i*20,256])} stroke="#48627a" strokeOpacity=".25" strokeWidth=".6"/>)}
    {Array.from({ length: 13 }, (_, i) => <polyline key={i} points={points([0,i*20],[432,i*20])} stroke="#48627a" strokeOpacity=".25" strokeWidth=".6"/>)}
    <polygon points={points([0,0],[432,0],[432,58],[0,58])} fill="#223a51" fillOpacity=".7" stroke="#395974"/>
    <polyline points={points([20,64],[410,64])} stroke="#6882a0" strokeDasharray="5 5" />
    {connections && lines.flatMap((line, i) => line.dependencies.map((id, j) => {
      const x = servicePositions[services.findIndex(service => service.id === id)] + 18
      const y = linePositions[i]
      return <polyline key={`${id}-${line.id}`} className="map-connection" points={points([x,48,2],[x,69+j*4,2],[23+j*5,69+j*4,2],[23+j*5,y+17,2],[42,y+17,2])} stroke={statusAt(plan, id, minute) === 'online' ? '#66a8ff' : '#ff747f'} fill="none" strokeDasharray="4 4" strokeOpacity={selected === line.id || selected === id ? '.95' : '.32'}/>
    }))}
    {services.map((service, i) => {
      const x = servicePositions[i]
      const light = colors[statusAt(plan, service.id, minute)]
      const [sx, sy] = project(x+15, 24, 34+i*3)
      const label = ['NET', 'SAN', 'SRV', 'BKP'][i]
      return <g key={service.id} {...interactive(service.id, `${label} · ${service.name}`)}>
        <polygon className="map-target" points={points([x-8,12],[x+49,12],[x+49,54],[x-8,54])} fill={light} fillOpacity={selected === service.id ? '.24' : '.07'} stroke={light} strokeOpacity={selected === service.id ? '1' : '.45'}/>
        <polygon points={points([x-8,12,35],[x+44,12,35],[x+53,54],[x-8,54])} fill="transparent"/>
        <Rack x={x} variant={i}/>
        <rect x={sx-10} y={sy-9} width="28" height="15" rx="3" fill="#101a2a" stroke={light} strokeOpacity=".55"/>
        <text x={sx+4} y={sy+2} textAnchor="middle" fill={light} className="map-service-label">{label}</text>
      </g>
    })}
    {lines.map((line, i) => {
      const y = linePositions[i]
      const light = colors[statusAt(plan, line.id, minute)]
      const [sx, sy] = project(38, y + 25, 10)
      return <g key={line.id} {...interactive(line.id, line.name)}>
        <polygon className="map-target" points={points([38,y-2],[400,y-2],[400,y+39],[38,y+39])} fill={light} fillOpacity={selected === line.id ? '.24' : '.06'} stroke={light} strokeOpacity={selected === line.id ? '1' : '.3'}/>
        <MachineLine y={y} variant={i} light={light}/>
        <circle cx={sx} cy={sy} r="10" fill="#0f1c2c" stroke={light}/>
        <text x={sx} y={sy+3.8} textAnchor="middle" className="map-line-label" fill={light}>{['A','B','C'][i]}</text>
      </g>
    })}
  </svg>
}
