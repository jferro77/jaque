import { useMemo, useRef, useState } from 'react'
import { GAMES_WINDOW, type StrengthPoint } from '../../lib/strength'
import { locale, t } from '../../i18n'

const W = 320
const H = 128
const PAD = { l: 34, r: 8, t: 10, b: 20 }
const fmtDay = (t: number) => new Date(t).toLocaleDateString(locale(), { day: 'numeric', month: 'short' })

/**
 * Rendimiento en tus partidas (una serie: media móvil del rendimiento en las analizadas). Línea de 2 px, rejilla
 * discreta y, al pasar el ratón o el dedo, una guía vertical con la fecha y el valor. Si el nivel estimado
 * (que suma también cuentas y puzzles) es distinto, se dibuja como línea discontinua con su leyenda.
 */
export default function LevelChart({ points, level }: { points: StrengthPoint[]; level?: number }) {
  const [hover, setHover] = useState<number | null>(null)
  // La línea del nivel solo aporta si no coincide con el último punto.
  const showLevel = level !== undefined && Math.abs(level - points[points.length - 1].rating) >= 10
  const svg = useRef<SVGSVGElement>(null)

  const geo = useMemo(() => {
    const ys = [...points.map((p) => p.rating), ...(showLevel ? [level!] : [])]
    let lo = Math.floor((Math.min(...ys) - 50) / 100) * 100
    let hi = Math.ceil((Math.max(...ys) + 50) / 100) * 100
    if (hi - lo < 200) {
      lo -= 100
      hi += 100
    }
    // Un punto por partida, repartidos por igual (las partidas seguidas no se amontonan).
    const x = (i: number) => PAD.l + (i / Math.max(1, points.length - 1)) * (W - PAD.l - PAD.r)
    const y = (v: number) => PAD.t + (1 - (v - lo) / (hi - lo)) * (H - PAD.t - PAD.b)
    const ticks = [lo, (lo + hi) / 2, hi]
    const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.rating).toFixed(1)}`).join(' ')
    return { x, y, ticks, d }
  }, [points, showLevel, level])

  const pick = (clientX: number) => {
    const r = svg.current?.getBoundingClientRect()
    if (!r) return
    const px = ((clientX - r.left) / r.width) * W
    let best = 0
    points.forEach((_, i) => {
      if (Math.abs(geo.x(i) - px) < Math.abs(geo.x(best) - px)) best = i
    })
    setHover(best)
  }

  const last = points.length - 1
  const h = hover ?? last
  const hp = points[h]
  return (
    <figure className="space-y-1.5 rounded-[14px] bg-gray-900 p-3">
      <figcaption className="space-y-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-bold">{t('Rendimiento en tus partidas')}</span>
          <span className="text-xs tabular-nums text-gray-200">
            {fmtDay(hp.at)} · ≈{hp.rating}
          </span>
        </span>
        <span className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-gray-400">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded-full bg-brand" aria-hidden="true" />
            {t('Media de tus últimas {n} analizadas', { n: Math.min(GAMES_WINDOW, points[last].games) })}
          </span>
          {showLevel && (
            <span className="flex items-center gap-1.5">
              <span className="w-4 border-t-2 border-dashed border-ok" aria-hidden="true" />
              {t('Tu nivel ≈{level} (con cuentas y puzzles)', { level })}
            </span>
          )}
        </span>
      </figcaption>
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${H}`}
        className="block w-full touch-none select-none"
        role="img"
        aria-label={t('Rendimiento en tus partidas analizadas: de ≈{from} el {fromDay} a ≈{to} el {toDay}', { from: points[0].rating, fromDay: fmtDay(points[0].at), to: points[last].rating, toDay: fmtDay(points[last].at) })}
        onPointerMove={(e) => pick(e.clientX)}
        onPointerDown={(e) => pick(e.clientX)}
        onPointerLeave={() => setHover(null)}
      >
        {geo.ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={geo.y(t)} y2={geo.y(t)} stroke="currentColor" className="text-gray-700" strokeWidth={1} />
            <text x={PAD.l - 6} y={geo.y(t) + 3.5} textAnchor="end" className="fill-gray-400 text-[13px] tabular-nums">
              {Math.round(t)}
            </text>
          </g>
        ))}
        <text x={PAD.l} y={H - 4} className="fill-gray-400 text-[13px]">
          {fmtDay(points[0].at)}
        </text>
        <text x={W - PAD.r} y={H - 4} textAnchor="end" className="fill-gray-400 text-[13px]">
          {fmtDay(points[last].at)}
        </text>
        {showLevel && (
          <line x1={PAD.l} x2={W - PAD.r} y1={geo.y(level!)} y2={geo.y(level!)} stroke="var(--color-ok)" strokeWidth={1.5} strokeDasharray="5 4" />
        )}
        {hover !== null && <line x1={geo.x(h)} x2={geo.x(h)} y1={PAD.t} y2={H - PAD.b} stroke="currentColor" className="text-gray-500" strokeWidth={1} />}
        <path d={geo.d} fill="none" stroke="var(--color-brand)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={geo.x(h)} cy={geo.y(hp.rating)} r={4.5} fill="var(--color-brand)" stroke="var(--color-gray-800)" strokeWidth={2} />
      </svg>
      <details className="text-xs text-gray-400">
        <summary className="cursor-pointer">{t('Ver los datos')}</summary>
        <table className="mt-1 w-full tabular-nums">
          <tbody>
            {points
              .slice(-12)
              .reverse()
              .map((p) => (
                <tr key={p.at}>
                  <td>{fmtDay(p.at)}</td>
                  <td className="text-right">≈{p.rating}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
