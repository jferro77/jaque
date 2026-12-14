import { useState } from 'react'
import { addDays } from '../../lib/xp'
import Icon from '../../ui/Icon'
import Flame from '../../ui/Flame'
import { t } from '../../i18n'

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const dow = (d: string) => (new Date(`${d}T12:00`).getDay() + 6) % 7
/** «lunes, 7 de diciembre» (para lectores de pantalla y al pasar el ratón). */
const longDay = (d: string) => new Date(`${d}T12:00`).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })
const dayLabel = (d: string, on: boolean, ice: boolean) => `${longDay(d)}${on ? ': practicaste' : ice ? ': congelador' : ''}`

/** Esta semana como fila de llamas (encendidas los días con práctica). */
export function WeekFlames({ today, active, frozen }: { today: string; active: Set<string>; frozen: Set<string> }) {
  const monday = addDays(today, -dow(today))
  return (
    <div className="flex justify-between gap-1">
      {WEEKDAYS.map((w, i) => {
        const d = addDays(monday, i)
        const on = active.has(d)
        const ice = frozen.has(d)
        return (
          <div key={d} className="flex flex-col items-center gap-1">
            <span className={`text-xs font-bold ${d === today ? 'text-gray-100' : 'text-gray-400'}`}>{w}</span>
            <span
              className={`grid h-10 w-10 place-items-center rounded-full ${on ? 'bg-[#ff7a2e]/15' : ice ? 'bg-sky-400/20 text-sky-400' : d > today ? 'bg-gray-900/50' : 'bg-gray-900'} ${d === today ? 'ring-2 ring-[#ff7a2e]/70' : ''}`}
              title={dayLabel(d, on, ice)}
              role="img"
              aria-label={dayLabel(d, on, ice)}
            >
              {ice ? <Icon name="snow" size={18} /> : <Flame size={24} lit={on} className={on || d === today ? '' : 'opacity-40'} />}
            </span>
          </div>
        )
      })}
    </div>
  )
}

/** Calendario mensual: los días seguidos de racha quedan unidos por una banda naranja. */
export default function StreakCalendar({ today, active, frozen }: { today: string; active: Set<string>; frozen: Set<string> }) {
  const [offset, setOffset] = useState(0)
  const base = new Date(`${today.slice(0, 7)}-01T12:00`)
  base.setMonth(base.getMonth() + offset)
  const y = base.getFullYear()
  const m = base.getMonth()
  const first = `${y}-${String(m + 1).padStart(2, '0')}-01`
  const daysIn = new Date(y, m + 1, 0).getDate()
  const lead = dow(first)
  const cells: (string | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: daysIn }, (_, i) => addDays(first, i))]
  while (cells.length % 7) cells.push(null)
  const kept = (d: string) => active.has(d) || frozen.has(d)
  const monthDays = cells.filter((d): d is string => !!d && d <= today)
  const practiced = monthDays.filter((d) => active.has(d)).length

  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <button className="btn btn-ghost min-h-9 px-2" onClick={() => setOffset(offset - 1)} aria-label={t('Mes anterior')}>
          <Icon name="back" size={18} />
        </button>
        <p className="flex-1 text-center font-display text-lg font-bold capitalize">
          {MONTHS[m]} {y}
        </p>
        <button className="btn btn-ghost min-h-9 px-2" onClick={() => setOffset(offset + 1)} disabled={offset >= 0} aria-label={t('Mes siguiente')}>
          <Icon name="arrow" size={18} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-y-1.5 text-center text-sm font-semibold tabular-nums">
        {WEEKDAYS.map((d) => (
          <span key={d} className="pb-1 text-xs text-gray-400">
            {d}
          </span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={`e${i}`} />
          const on = active.has(d)
          const ice = frozen.has(d)
          const col = i % 7
          const joinL = kept(d) && col > 0 && kept(addDays(d, -1))
          const joinR = kept(d) && col < 6 && kept(addDays(d, 1)) && addDays(d, 1) <= today
          const band = ice && !on ? 'bg-sky-400/25' : 'bg-[#ff7a2e]/25'
          return (
            <span key={d} className="relative flex h-10 items-center justify-center">
              {joinL && <span className={`absolute inset-y-1 left-0 right-1/2 ${band}`} />}
              {joinR && <span className={`absolute inset-y-1 left-1/2 right-0 ${band}`} />}
              <span
                title={dayLabel(d, on, ice)}
                role="img"
                aria-label={dayLabel(d, on, ice)}
                className={`relative grid h-8 w-8 place-items-center rounded-full ${
                  on
                    ? 'bg-gradient-to-b from-[#ffb02e] to-[#ff4d1f] text-white shadow-[0_0_8px_rgb(255_120_40/0.45)]'
                    : ice
                      ? 'bg-sky-400 text-gray-900'
                      : d > today
                        ? 'text-gray-600'
                        : 'text-gray-400'
                } ${d === today ? 'ring-2 ring-gray-100 ring-offset-2 ring-offset-gray-800' : ''}`}
              >
                {ice && !on ? <Icon name="snow" size={14} /> : Number(d.slice(8))}
              </span>
            </span>
          )
        })}
      </div>
      <p className="mt-3 text-center text-sm text-gray-400">
        <b className="text-gray-100">{practiced}</b> {practiced === 1 ? t('día con práctica este mes') : t('días con práctica este mes')}
      </p>
    </div>
  )
}
