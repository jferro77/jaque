import { MAX_FREEZES } from '../../lib/streak'
import { useGami } from './store'

export interface GamiNav {
  onDaily: () => void
  onRun: (mode?: 'rush3' | 'streak') => void
  onProgress: () => void
}

/** Cabecera: racha y XP de hoy. */
export function HeaderBadge({ onClick }: { onClick: () => void }) {
  const g = useGami()
  if (!g) return null
  const pct = Math.min(100, Math.round((g.xp.today / g.goal) * 100))
  return (
    <button className="flex shrink-0 items-center gap-2 rounded px-2 py-1 text-sm hover:bg-gray-800" onClick={onClick} title="Tu progreso">
      <span className={g.streak.activeToday ? 'text-orange-400' : 'text-gray-400'}>🔥 {g.streak.current}</span>
      <span className="hidden items-center gap-1 sm:flex">
        <span className="h-1.5 w-12 overflow-hidden rounded bg-gray-700">
          <span className={`block h-full ${g.xp.goalMet ? 'bg-green-500' : 'bg-yellow-500'}`} style={{ width: `${pct}%` }} />
        </span>
        <span className="text-xs text-gray-400">
          {g.xp.today}/{g.goal}
        </span>
      </span>
    </button>
  )
}

/** Inicio: racha, objetivo diario, puzzle del día y modos de juego. */
export default function TodayCard({ nav }: { nav: GamiNav }) {
  const g = useGami()
  if (!g) return null
  const pct = Math.min(100, Math.round((g.xp.today / g.goal) * 100))
  const s = g.streak
  return (
    <section className="grid gap-3 rounded bg-gray-800 p-4 sm:grid-cols-[auto_1fr_auto] sm:items-center">
      <button className="flex items-center gap-3 text-left" onClick={nav.onProgress}>
        <span className={`text-4xl ${s.activeToday ? '' : 'opacity-40 grayscale'}`}>🔥</span>
        <span>
          <span className="block text-2xl font-bold">
            {s.current} {s.current === 1 ? 'día' : 'días'}
          </span>
          <span className="block text-xs text-gray-400">
            {s.activeToday ? '¡Racha de hoy hecha!' : s.current > 0 ? 'Practica hoy para no perderla' : 'Empieza tu racha hoy'} · 🧊 {s.freezes}/{MAX_FREEZES}
          </span>
        </span>
      </button>
      <div>
        <div className="flex justify-between text-sm">
          <span>Objetivo diario</span>
          <span className={g.xp.goalMet ? 'text-green-400' : 'text-gray-300'}>
            {g.xp.today}/{g.goal} XP {g.xp.goalMet && '✓'}
          </span>
        </div>
        <div className="mt-1 h-3 overflow-hidden rounded bg-gray-700">
          <div className={`h-full transition-all ${g.xp.goalMet ? 'bg-green-500' : 'bg-yellow-500'}`} style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className={`btn ${g.dailyDone ? '' : 'btn-primary'}`} onClick={nav.onDaily}>
          🧩 Puzzle del día {g.dailyDone && '✓'}
        </button>
        <button className="btn" onClick={() => nav.onRun('rush3')}>
          ⏱ Contrarreloj
        </button>
        <button className="btn" onClick={() => nav.onRun('streak')}>
          💎 Sin fallos
        </button>
      </div>
    </section>
  )
}
