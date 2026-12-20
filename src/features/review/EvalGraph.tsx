import type { MoveReview } from '../../lib/review'
import { CLASS_INFO } from '../../lib/review'
import { t } from '../../i18n'

/**
 * Gráfico de la probabilidad de victoria de las blancas a lo largo de la partida.
 * Clic en el gráfico para ir a esa jugada; se marcan errores, oportunidades perdidas, brillantes, complicadas
 * y los momentos clave (raya vertical).
 */
export default function EvalGraph({
  moves,
  current,
  onSelect,
  height = 90,
  keyMoments = [],
}: {
  moves: MoveReview[]
  current: number
  onSelect: (ply: number) => void
  height?: number
  /** Momentos clave: raya vertical y marca más grande. */
  keyMoments?: number[]
}) {
  const W = 600
  const n = Math.max(1, moves.length)
  const x = (i: number) => ((i + 1) / n) * W
  const y = (p: number) => (1 - p) * height
  const pts = [`0,${y(0.5)}`, ...moves.map((m, i) => `${x(i)},${y(m.wpWhite)}`)]
  const area = `M0,${height} L${pts.join(' L')} L${W},${height} Z`
  const marks = moves.filter((m) => ['blunder', 'miss', 'mistake', 'brilliant', 'great', 'tricky'].includes(m.cls))
  return (
    <svg
      viewBox={`0 0 ${W} ${height}`}
      className="h-24 w-full cursor-pointer rounded-lg bg-gray-700"
      preserveAspectRatio="none"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        const i = Math.round(((e.clientX - r.left) / r.width) * n) - 1
        onSelect(Math.max(-1, Math.min(moves.length - 1, i)))
      }}
      role="img"
      aria-label={t('Gráfico de evaluación')}
    >
      <path d={area} fill="#e5e7eb" />
      <line x1="0" x2={W} y1={height / 2} y2={height / 2} stroke="#9ca3af" strokeWidth="1" strokeDasharray="4 4" />
      {keyMoments.map((k) => (
        <line key={`k${k}`} x1={x(k)} x2={x(k)} y1="0" y2={height} stroke="#ffd25c" strokeOpacity="0.55" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      ))}
      {current >= 0 && <line x1={x(current)} x2={x(current)} y1="0" y2={height} stroke="#60a5fa" strokeWidth="2" />}
      {marks.map((m) => (
        <ellipse
          key={m.ply}
          cx={x(m.ply)}
          cy={y(m.wpWhite)}
          rx={keyMoments.includes(m.ply) ? 7 : 5}
          ry={keyMoments.includes(m.ply) ? 7 : 5}
          fill={CLASS_INFO[m.cls].color}
          stroke="#fff"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}
