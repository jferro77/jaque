import { useGami } from './store'
import { useIgnite } from './useIgnite'
import Flame from '../../ui/Flame'
import { t } from '../../i18n'

/** Cabecera: racha y XP de hoy. */
export function HeaderBadge({ onClick }: { onClick: () => void }) {
  const g = useGami()
  const igniting = useIgnite()
  if (!g) return null
  const pct = Math.min(100, Math.round((g.xp.today / g.goal) * 100))
  return (
    <button
      className="flex shrink-0 items-center gap-2.5 rounded-[10px] px-2 py-1.5 text-sm font-semibold hover:bg-gray-700"
      onClick={onClick}
      aria-label={t('Racha de {n} {days}; {xp} de {goal} XP hoy. Ver tu progreso', { n: g.streak.current, days: g.streak.current === 1 ? t('día') : t('días'), xp: g.xp.today, goal: g.goal })}
    >
      <span className={`flex items-center gap-1 text-base font-extrabold ${g.streak.activeToday ? 'text-flame' : 'text-gray-400'}`}>
        <Flame size={22} lit={g.streak.activeToday} igniting={igniting} />
        <span key={igniting ? 'up' : 'still'} className={`tabular-nums ${igniting ? 'count-bump' : ''}`}>
          {g.streak.current}
        </span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-1.5 w-12 overflow-hidden rounded-full bg-gray-700">
          <span className={`block h-full rounded-full ${g.xp.goalMet ? 'bg-ok' : 'bg-brand'}`} style={{ width: `${pct}%` }} />
        </span>
        <span className="text-xs text-gray-400 tabular-nums">
          {g.xp.today}/{g.goal}
        </span>
      </span>
    </button>
  )
}
