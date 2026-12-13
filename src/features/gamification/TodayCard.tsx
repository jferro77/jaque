import { MAX_FREEZES } from '../../lib/streak'
import { useGami } from './store'
import { useIgnite } from './useIgnite'
import Icon from '../../ui/Icon'
import Flame from '../../ui/Flame'

export interface GamiNav {
  onDaily: () => void
  onRun: (mode?: 'rush3' | 'streak') => void
  onProgress: () => void
}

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
      aria-label={`Racha de ${g.streak.current} ${g.streak.current === 1 ? 'día' : 'días'}; ${g.xp.today} de ${g.goal} XP hoy. Ver tu progreso`}
    >
      <span className={`flex items-center gap-1 text-base font-extrabold ${g.streak.activeToday ? 'text-[#ff7a2e]' : 'text-gray-400'}`}>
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

/** Inicio: racha, objetivo diario, puzzle del día y modos de juego. */
export default function TodayCard({ nav }: { nav: GamiNav }) {
  const g = useGami()
  const igniting = useIgnite()
  if (!g) return <section className="h-[188px] animate-pulse rounded-[20px] bg-brand-field" aria-busy="true" />
  const pct = Math.min(100, Math.round((g.xp.today / g.goal) * 100))
  const s = g.streak
  const R = 34
  const C = 2 * Math.PI * R
  return (
    <section
      aria-label="Hoy"
      className="grid gap-5 overflow-hidden rounded-[20px] bg-brand-field p-5 text-white sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-6"
    >
      <div className="flex items-center justify-between gap-3 sm:justify-start sm:gap-5">
        <button className="flex items-center gap-3 rounded-[12px] text-left" onClick={nav.onProgress} aria-label={`Racha: ${s.current} ${s.current === 1 ? 'día' : 'días'}. Ver progreso`}>
          <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-full ${s.activeToday ? 'bg-white/15' : 'bg-white/8'}`}>
            <Flame size={40} lit={s.activeToday} igniting={igniting} />
          </span>
          <span>
            <span key={igniting ? 'up' : 'still'} className={`figure block text-[40px] leading-none ${igniting ? 'count-bump' : ''}`}>
              {s.current}
            </span>
            <span className="block whitespace-nowrap text-sm text-white/80">{s.current === 1 ? 'día de racha' : 'días de racha'}</span>
          </span>
        </button>
        <div className="hidden h-14 w-px bg-white/20 min-[400px]:block" />
        <button className="flex items-center gap-3 rounded-[12px] text-left" onClick={nav.onProgress} aria-label={`Objetivo diario: ${g.xp.today} de ${g.goal} XP`}>
          <svg width="64" height="64" viewBox="0 0 80 80" className="-rotate-90" aria-hidden="true">
            <circle cx="40" cy="40" r={R} fill="none" stroke="rgb(255 255 255 / 0.18)" strokeWidth="9" />
            <circle
              cx="40"
              cy="40"
              r={R}
              fill="none"
              stroke={g.xp.goalMet ? '#5be39a' : '#fff'}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - pct / 100)}
              className="transition-[stroke-dashoffset] duration-700"
            />
          </svg>
          <span>
            <span className="figure block text-2xl leading-none">
              {g.xp.today}
              <span className="text-base text-white/70">/{g.goal}</span>
            </span>
            <span className="block whitespace-nowrap text-sm text-white/80">{g.xp.goalMet ? 'objetivo cumplido' : 'XP de hoy'}</span>
          </span>
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:justify-end lg:flex-nowrap">
        <button className="btn min-h-11 flex-col px-2 text-[13px] sm:flex-row sm:px-4 sm:text-sm bg-white text-[#1d2459] hover:bg-white/90" onClick={nav.onDaily}>
          {g.dailyDone ? <Icon name="check" size={18} /> : <Icon name="puzzles" size={18} />}
          Puzzle del día
        </button>
        <button className="btn min-h-11 flex-col px-2 text-[13px] sm:flex-row sm:px-4 sm:text-sm bg-white/14 text-white hover:bg-white/22" onClick={() => nav.onRun('rush3')}>
          <Icon name="clock" size={18} />
          Contrarreloj
        </button>
        <button className="btn min-h-11 flex-col px-2 text-[13px] sm:flex-row sm:px-4 sm:text-sm bg-white/14 text-white hover:bg-white/22" onClick={() => nav.onRun('streak')}>
          <Icon name="diamond" size={18} />
          Sin fallos
        </button>
      </div>
      <p className="text-sm text-white/80 sm:col-span-2">
        {s.activeToday ? 'Racha de hoy hecha.' : s.current > 0 ? 'Practica hoy para no perder la racha.' : 'Resuelve un puzzle para empezar tu racha.'}{' '}
        Congeladores: {s.freezes}/{MAX_FREEZES}.
      </p>
    </section>
  )
}
