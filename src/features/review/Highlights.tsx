import { useMemo, useState } from 'react'
import { timeAgo } from '../../lib/format'
import { opponentOf, PERIOD_NAMES, periodSummary, type GameItem, type Highlight, type Period } from '../../lib/highlights'
import Icon, { type IconName } from '../../ui/Icon'
import MoveBadge from './MoveBadge'

/** Cabecera de Partidas: resumen y mejores partidas de la semana, el mes, el año o de siempre. */
export default function Highlights({ items, onOpen }: { items: GameItem[]; onOpen: (gameId: string) => void }) {
  const [period, setPeriod] = useState<Period>('month')
  const s = useMemo(() => periodSummary(items, period), [items, period])

  const cards: { icon: IconName | 'brilliant'; title: string; h?: Highlight; value: (h: Highlight) => string }[] = [
    { icon: 'target', title: 'Mejor precisión', h: s.bestAccuracy, value: (h) => `${h.value.toFixed(1)} %` },
    { icon: 'brilliant', title: 'Más brillantes', h: s.mostBrilliants, value: (h) => `${h.value} ${h.value === 1 ? 'brillante' : 'brillantes'}` },
    { icon: 'star', title: 'Mejor partida', h: s.bestPerformance, value: (h) => `jugaste a nivel ≈${h.value}` },
    { icon: 'trophy', title: 'Mejor victoria', h: s.bestWin, value: (h) => `contra ${h.value}` },
  ]

  return (
    <section className="space-y-3" aria-labelledby="hl-title">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="hl-title" className="mr-auto text-xl">
          Tus mejores partidas
        </h2>
        <div className="flex gap-1 rounded-full bg-gray-800 p-1" role="group" aria-label="Periodo">
          {(Object.keys(PERIOD_NAMES) as Period[]).map((p) => (
            <button
              key={p}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${period === p ? 'bg-gray-100 text-gray-900' : 'text-gray-300 hover:bg-gray-700'}`}
              aria-pressed={period === p}
              onClick={() => setPeriod(p)}
            >
              {PERIOD_NAMES[p]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Partidas" value={String(s.games)} />
        <Stat label="Victorias" value={s.games ? `${Math.round((s.wins / s.games) * 100)} %` : '—'} sub={`${s.wins}V · ${s.draws}T · ${s.losses}D`} />
        <Stat label="Precisión media" value={s.accuracy !== null ? `${s.accuracy.toFixed(1)} %` : '—'} sub={`${s.analyzed} analizadas`} />
        <Stat label="Mejor racha" value={s.winStreak ? `${s.winStreak} ${s.winStreak === 1 ? 'victoria' : 'victorias'}` : '—'} />
      </div>

      {s.games === 0 ? (
        <p className="card text-sm text-gray-400">No hay partidas en este periodo. Prueba con un periodo más largo.</p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {cards.map((c) => (
            <button
              key={c.title}
              className="card flex items-center gap-3 text-left transition-colors enabled:hover:bg-gray-700 disabled:opacity-60"
              disabled={!c.h}
              onClick={() => c.h && onOpen(c.h.item.game.id)}
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-strong">
                {c.icon === 'brilliant' ? <MoveBadge cls="brilliant" size={22} /> : <Icon name={c.icon} size={22} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-semibold uppercase tracking-wide text-gray-400">{c.title}</span>
                {c.h ? (
                  <>
                    <span className="block font-semibold">{c.value(c.h)}</span>
                    <span className="block truncate text-xs text-gray-400">
                      vs {opponentOf(c.h.item.game).name} · {timeAgo(c.h.item.game.playedAt)}
                    </span>
                  </>
                ) : (
                  <span className="block text-sm text-gray-400">{c.title === 'Mejor victoria' ? 'Sin victorias en este periodo' : 'Analiza partidas para verlo'}</span>
                )}
              </span>
              {c.h && (
                <span className="text-gray-500">
                  <Icon name="arrow" size={18} />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-[14px] bg-gray-800 p-3">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="figure text-xl">{value}</p>
      {sub && <p className="text-xs text-gray-500">{sub}</p>}
    </div>
  )
}
