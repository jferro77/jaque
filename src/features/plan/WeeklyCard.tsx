import { themeName } from '../../lib/puzzles'
import { seasonAchievement } from '../../lib/achievements'
import { seasonId, type Mission } from '../../lib/weekly'
import Icon from '../../ui/Icon'
import { missionIcon, missionTitle } from './weeklyLook'
import { Medal } from '../gamification/medals'
import { themeLook } from '../gamification/medalLook'
import { pillarInk, pillarSoft } from '../lessons/look'
import type { WeeklyView } from './weekly'
import { t } from '../../i18n'

/** Etiqueta corta bajo cada anillo. */
const ringLabel = (m: Mission) =>
  m.kind === 'puzzles' ? `${m.done}/${m.total}` : m.kind === 'lesson' ? t('Lección') : m.kind === 'game' ? t('Partida') : m.convert && !m.practiceId ? t('Remata') : t('Práctica')

/** Anillo de progreso de una misión, con su glifo dentro; hecho → relleno verde con ✓. */
export function MissionRing({ m, color, size = 46 }: { m: Mission; color: string; size?: number }) {
  const r = 20
  const c = 2 * Math.PI * r
  const p = m.total ? m.done / m.total : 0
  return (
    <span className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="24" cy="24" r={r} fill="none" stroke="var(--color-gray-700)" strokeWidth="4" />
        {p > 0 && (
          <circle
            cx="24"
            cy="24"
            r={r}
            fill="none"
            stroke={m.complete ? 'var(--color-ok)' : color}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - p)}
            className="transition-[stroke-dashoffset] duration-700"
          />
        )}
      </svg>
      <span
        className={`relative grid place-items-center rounded-full ${m.complete ? 'bg-ok text-gray-900 animate-pop' : ''}`}
        style={{ width: size * 0.68, height: size * 0.68, ...(m.complete ? {} : { color }) }}
      >
        <Icon name={m.complete ? 'check' : missionIcon(m)} size={Math.round(size * 0.4)} />
      </span>
    </span>
  )
}

/**
 * NEW-013: el reto de la semana dentro de la tarjeta del plan: glifo del tema y 4 anillos (uno por misión). Tocar un
 * anillo abre su actividad. Con las 4 hechas, la medalla de temporada ocupa el sitio del glifo.
 */
export default function WeeklyCard({ w, onMission }: { w: WeeklyView; onMission: (m: Mission) => void }) {
  const look = themeLook(w.state.theme)
  const medal = w.complete ? seasonAchievement(seasonId(w.state.week, w.state.theme)) : null
  const done = w.missions.filter((m) => m.complete).length
  return (
    <section
      className="relative overflow-hidden rounded-[var(--radius-card)] p-3"
      style={{ background: pillarSoft(look.color, 14), boxShadow: `inset 0 0 0 1.5px ${pillarSoft(look.color, 40)}` }}
      data-testid="weekly"
      aria-label={t('Reto semanal: {theme}. {done} de 4 misiones.', { theme: themeName(w.state.theme), done })}
    >
      <div className="flex items-center gap-3">
        {medal ? (
          <span className="animate-pop"><Medal a={medal} at={w.medalAt ?? 1} size={44} /></span>
        ) : (
          <span className="grid size-11 shrink-0 place-items-center rounded-[30%]" style={{ color: look.color, background: pillarSoft(look.color, 24) }} aria-hidden="true">
            <Icon name={look.icon} size={24} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide" style={{ color: pillarInk(look.color) }}>
            {w.complete ? t('¡Medalla de temporada!') : t('Reto semanal')}
          </p>
          <p className="truncate font-display text-lg font-bold leading-tight">{themeName(w.state.theme)}</p>
        </div>
        <span className="figure shrink-0 rounded-full bg-gray-900/40 px-2.5 py-0.5 text-sm tabular-nums" aria-hidden="true">
          {done}/4
        </span>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-1">
        {w.missions.map((m) => (
          <button
            key={m.kind}
            className="flex flex-col items-center gap-1 rounded-[14px] py-1.5 transition-transform hover:bg-gray-900/20 active:scale-95"
            onClick={() => onMission(m)}
            aria-label={`${missionTitle(m, w.state.theme)}${m.complete ? '. ' + t('Hecha') : m.total > 1 ? ` (${m.done}/${m.total})` : ''}`}
            data-testid={`weekly-${m.kind}`}
          >
            <MissionRing m={m} color={look.color} />
            <span className="text-xs font-bold text-gray-300 tabular-nums" aria-hidden="true">{ringLabel(m)}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
