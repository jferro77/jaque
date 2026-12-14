import { useMemo, useState } from 'react'
import { percent, timeAgo } from '../../lib/format'
import { MIN_OWN_MOVES, opponentOf, PERIOD_NAMES, periodSummary, type GameItem, type Highlight, type Period } from '../../lib/highlights'
import Icon, { type IconName } from '../../ui/Icon'
import MoveBadge from './MoveBadge'
import { t } from '../../i18n'

/** Cabecera de Partidas: resumen y mejores partidas de la semana, el mes, el año o de siempre. */
export default function Highlights({ items, onOpen }: { items: GameItem[]; onOpen: (gameId: string) => void }) {
  const [period, setPeriod] = useState<Period>('month')
  const s = useMemo(() => periodSummary(items, period), [items, period])

  const cards: { icon: IconName | 'brilliant'; title: string; h?: Highlight; value: (h: Highlight) => string; empty?: string }[] = [
    // «Tu mejor partida» primero: cómo jugaste, no solo la precisión (y por qué se eligió).
    {
      icon: 'star',
      title: t('Tu mejor partida'),
      h: s.bestGame,
      value: (h) => h.why ?? '',
      empty: t('Analiza partidas de al menos {n} jugadas tuyas fuera de teoría', { n: MIN_OWN_MOVES }),
    },
    { icon: 'target', title: t('Mejor precisión'), h: s.bestAccuracy, value: (h) => percent(h.value), empty: t('Ninguna analizada con {n}+ jugadas tuyas', { n: MIN_OWN_MOVES }) },
    { icon: 'brilliant', title: t('Más brillantes'), h: s.mostBrilliants, value: (h) => `${h.value} ${h.value === 1 ? t('brillante') : t('brillantes')}` },
    { icon: 'trophy', title: t('Mejor victoria'), h: s.bestWin, value: (h) => t('contra {name}', { name: h.value }), empty: t('Sin victorias en este periodo') },
  ]

  return (
    <section className="space-y-3" aria-labelledby="hl-title">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="hl-title" className="mr-auto text-xl">
          {t('Tus mejores partidas')}
        </h2>
        <div className="flex gap-1 rounded-full bg-gray-800 p-1" role="group" aria-label={t('Periodo')}>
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
        <Stat label={t('Partidas')} value={String(s.games)} />
        <Stat label={t('Victorias')} value={s.games ? `${Math.round((s.wins / s.games) * 100)} %` : '—'} sub={t('{w}V · {d}T · {l}D', { w: s.wins, d: s.draws, l: s.losses })} />
        <Stat label={t('Precisión media')} value={s.accuracy !== null ? percent(s.accuracy) : '—'} sub={t('{n} analizadas', { n: s.analyzed })} />
        <Stat label={t('Mejor racha')} value={s.winStreak ? `${s.winStreak} ${s.winStreak === 1 ? t('victoria') : t('victorias')}` : '—'} />
      </div>

      {s.games === 0 ? (
        <p className="card text-sm text-gray-400">{t('No hay partidas en este periodo. Prueba con un periodo más largo.')}</p>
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
                    <span className="block font-semibold first-letter:uppercase" data-testid={c.title === t('Tu mejor partida') ? 'best-game-why' : undefined}>
                      {c.value(c.h)}
                    </span>
                    <span className="block truncate text-xs text-gray-400">
                      vs {opponentOf(c.h.item.game).name} · {timeAgo(c.h.item.game.playedAt)}
                    </span>
                  </>
                ) : (
                  <span className="block text-sm text-gray-400">{c.empty ?? t('Analiza partidas para verlo')}</span>
                )}
              </span>
              {c.h && (
                <span className="text-gray-400">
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
      {sub && <p className="text-xs text-gray-400">{sub}</p>}
    </div>
  )
}
