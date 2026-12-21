import { t } from '../../i18n'
import { useState } from 'react'
import { ghostRace, weekShareText, weekStart } from '../../lib/ghost'
import { shareText } from '../../lib/share'
import Icon from '../../ui/Icon'
import { levelFor } from '../../lib/playerLevel'
import { GlowBar, LevelBadge } from '../../ui/game'
import { useEquipped } from '../../ui/cosmetics'
import { useGami } from '../gamification/store'

/**
 * Diversión F7 · Competición (a): carrera contra **tu semana pasada** (el fantasma eres tú, con tus datos reales).
 * Dos barras: tú esta semana y tú la semana pasada a estas alturas; la meta del fantasma es su semana entera.
 */
export default function GhostCard() {
  const g = useGami()
  const frame = useEquipped('frame')
  const [shared, setShared] = useState<string | null>(null)
  if (!g) return null
  const r = ghostRace(g.events, g.today)
  const top = Math.max(r.ghostWeek.xp, r.you.xp, 1)
  const head = r.noGhost
    ? t('La semana que viene correrás contra esta')
    : r.beatWeek
      ? t('¡Ya superas toda tu semana pasada!')
      : r.ahead > 0
        ? t('Vas {n} XP por delante de tu semana pasada', { n: r.ahead })
        : r.behind > 0
          ? t('Tu semana pasada te saca {n} XP a estas alturas', { n: r.behind })
          : t('Empatado con tu semana pasada')
  const lvl = g.level
  const start = weekStart(g.today)
  const past = levelFor(g.events.reduce((n, e) => (e.day < start ? n + e.amount : n), 0))
  const rows: [string, number, number][] = [
    [t('días'), r.you.days, r.ghost.days],
    [t('puzzles'), r.you.puzzles, r.ghost.puzzles],
    [t('lecciones'), r.you.lessons, r.ghost.lessons],
  ]
  return (
    <section className="card space-y-4" aria-label={t('Contra tu semana pasada')} data-testid="ghost-card">
      <h2 className="flex items-center gap-2 text-lg">{t('Contra tu semana pasada')}</h2>
      <p className="figure text-xl leading-tight" data-testid="ghost-head">
        {head}
      </p>
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <LevelBadge level={lvl.level} glyph={lvl.tier.glyph} color={lvl.tier.color} frame={frame} size={40} />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="flex justify-between text-sm font-bold">
              <span>{t('Tú, esta semana')}</span>
              <span className="tabular-nums">{r.you.xp} XP</span>
            </p>
            <GlowBar value={r.you.xp / top} color="var(--color-brand)" label={t('Tú, esta semana')} />
          </div>
        </div>
        <div className="flex items-center gap-3 opacity-75">
          {/* El fantasma: tu emblema de entonces, apagado. */}
          <span className="grayscale" aria-hidden="true">
            <LevelBadge level={past.level} glyph={past.tier.glyph} color={past.tier.color} size={40} />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="flex justify-between text-sm font-bold">
              <span>{t('Tú, la semana pasada')}</span>
              <span className="tabular-nums">
                {r.ghost.xp} XP <span className="text-gray-400">/ {r.ghostWeek.xp}</span>
              </span>
            </p>
            <GlowBar value={r.ghost.xp / top} color="var(--color-gray-400)" label={t('Tú, la semana pasada')} />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {rows.map(([label, you, ghost]) => (
          <div key={label} className="rounded-[12px] bg-gray-900 p-2">
            <p className="figure text-lg leading-none">
              {you}
              <span className="text-sm text-gray-400"> / {ghost}</span>
            </p>
            <p className="text-xs font-semibold text-gray-400">{label}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {!r.noGhost && r.daysLeft > 0 && <p className="mr-auto text-xs font-semibold text-gray-400">{r.daysLeft === 1 ? t('Queda 1 día de semana') : t('Quedan {n} días de semana', { n: r.daysLeft })}</p>}
        {/* Diversión F8: resumen semanal compartible (solo tus cifras; sin nombres). */}
        <button
          className="btn ml-auto min-h-9 px-3 text-sm"
          data-testid="share-week"
          onClick={async () => {
            const res = await shareText(weekShareText(r.you, g.streak.current, lvl.level), t('Mi semana en Jaque'))
            setShared(res === 'copied' ? t('Copiado') : res === 'failed' ? t('No se pudo compartir') : null)
          }}
        >
          <Icon name="share" size={16} /> {t('Compartir mi semana')}
        </button>
        {shared && (
          <span className="text-xs font-bold text-gray-400" role="status">
            {shared}
          </span>
        )}
      </div>
    </section>
  )
}
