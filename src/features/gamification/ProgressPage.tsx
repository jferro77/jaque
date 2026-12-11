import Icon from '../../ui/Icon'
import { useEffect, useState } from 'react'
import { ACHIEVEMENTS, progress } from '../../lib/achievements'
import type { ReminderKind, ReminderSettings } from '../../lib/reminders'
import { RUN_MODES, type RunMode } from '../../lib/rush'
import { FREEZE_EVERY, MAX_FREEZES } from '../../lib/streak'
import { addDays, GOALS, xpByDay } from '../../lib/xp'
import { useSyncState } from '../account/syncStore'
import {
  getReminderSettings,
  notifyPlatform,
  permissionState,
  pushAvailable,
  requestPermission,
  setReminderSettings,
  showNotification,
} from './notify'
import { setGoal, useGami } from './store'

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

/** Progreso: racha y calendario, XP y objetivo, récords, logros y recordatorios. */
export default function ProgressPage() {
  const g = useGami()
  if (!g) return <p>Cargando…</p>
  const s = g.streak
  const byDay = xpByDay(g.events)
  const frozen = new Set(s.frozenDays)
  // Calendario de 5 semanas que acaba en la semana de hoy (lunes primero).
  const todayDow = (new Date(`${g.today}T12:00`).getDay() + 6) % 7
  const first = addDays(g.today, -(28 + todayDow))
  const cells = Array.from({ length: 35 }, (_, i) => addDays(first, i))
  const unlockedCount = ACHIEVEMENTS.filter((a) => g.unlocked.has(a.id)).length

  return (
    <div className="space-y-6">
      <h1 className="page-title">Tu progreso</h1>
      <section className="grid gap-4 md:grid-cols-2">
        <div className="card">
          <h2 className="flex items-center gap-2 text-lg">
            <span className="text-coral"><Icon name="flame" size={20} /></span> Racha
          </h2>
          <p className="figure mt-1 text-5xl">
            {s.current} <span className="font-sans text-base font-normal tracking-normal text-gray-400">{s.current === 1 ? 'día' : 'días'}</span>
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-gray-400">
            Mejor racha: {s.longest} · Congeladores:
            <span className="flex gap-0.5" aria-label={`${s.freezes} de ${MAX_FREEZES}`}>
              {Array.from({ length: MAX_FREEZES }, (_, i) => (
                <span key={i} className={i < s.freezes ? 'text-sky-400' : 'text-gray-600'}>
                  <Icon name="snow" size={16} />
                </span>
              ))}
            </span>
          </p>
          <p className="mt-2 text-sm text-gray-400">
            Cualquier actividad cuenta para la racha. Cada {FREEZE_EVERY} días seguidos ganas un congelador (máx. {MAX_FREEZES}); si un día
            no practicas, se gasta solo y la racha sigue.
          </p>
          <div className="mt-4 grid max-w-sm grid-cols-7 gap-1.5 text-center text-xs font-semibold tabular-nums">
            {WEEKDAYS.map((d) => (
              <span key={d} className="text-gray-500">
                {d}
              </span>
            ))}
            {cells.map((d) => {
              const xp = byDay.get(d) ?? 0
              const cls =
                d > g.today
                  ? 'bg-transparent'
                  : xp >= g.goal
                    ? 'bg-ok text-gray-900'
                    : xp > 0
                      ? 'bg-coral text-gray-900'
                      : frozen.has(d)
                        ? 'bg-sky-400 text-gray-900'
                        : 'bg-gray-700 text-gray-400'
              return (
                <span
                  key={d}
                  title={`${d}: ${xp} XP${frozen.has(d) ? ' (congelador)' : ''}`}
                  className={`flex aspect-square items-center justify-center rounded-lg ${cls} ${d === g.today ? 'ring-2 ring-brand ring-offset-2 ring-offset-gray-800' : ''}`}
                >
                  {d > g.today ? '' : frozen.has(d) ? <Icon name="snow" size={14} label="Congelador" /> : Number(d.slice(8))}
                </span>
              )
            })}
          </div>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-400">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-ok" /> objetivo cumplido</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-coral" /> actividad</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-sky-400" /> congelador</span>
          </p>
        </div>

        <div className="card">
          <h2 className="flex items-center gap-2 text-lg">
            <span className="text-brand"><Icon name="target" size={20} /></span> Experiencia
          </h2>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Hoy" value={`${g.xp.today}/${g.goal}`} />
            <Stat label="7 días" value={g.xp.week} />
            <Stat label="Total" value={g.xp.total} />
          </div>
          <p className="mt-4 text-sm text-gray-400">Objetivo diario</p>
          <div className="mt-1.5 flex flex-wrap gap-2" role="radiogroup" aria-label="Objetivo diario">
            {GOALS.map((x) => (
              <button key={x.xp} role="radio" aria-checked={g.goal === x.xp} className="chip" aria-pressed={g.goal === x.xp} onClick={() => setGoal(x.xp)}>
                {x.name} · {x.xp} XP
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-gray-400">
            Puzzle resuelto 8 XP · lección 20 · puzzle del día 20 · línea de aperturas 3+ · error corregido 6 · contrarreloj 2 por puzzle.
          </p>
          <h3 className="mt-4 font-semibold">Récords</h3>
          <div className="mt-1 grid grid-cols-2 gap-2 text-sm">
            {(Object.keys(RUN_MODES) as RunMode[]).map((m) => (
              <div key={m} className="flex items-baseline justify-between rounded-[10px] bg-gray-900 px-3 py-2">
                {RUN_MODES[m].name} <b className="figure text-lg">{g.best[m]}</b>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-xl">
          Logros <span className="text-sm font-normal text-gray-400">({unlockedCount}/{ACHIEVEMENTS.length})</span>
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((a) => {
            const at = g.unlocked.get(a.id)
            const p = progress(a, g.stats)
            return (
              <div key={a.id} className={`flex flex-col gap-2 rounded-[14px] p-3 sm:flex-row sm:gap-3 ${at ? 'bg-gray-800 shadow-[var(--shadow-card)]' : 'bg-gray-800/50 text-gray-400'}`}>
                <span className={`text-2xl ${at ? '' : 'opacity-30 grayscale'}`} aria-hidden="true">{a.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{a.name}</p>
                  <p className="text-sm">{a.description}</p>
                  {at ? (
                    <p className="text-sm text-ok">{new Date(at).toLocaleDateString('es-ES')}</p>
                  ) : (
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-700">
                      <div className="h-full rounded-full bg-brand" style={{ width: `${Math.round(p * 100)}%` }} />
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <ReminderPanel />
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg bg-gray-900 p-2">
      <p className="text-xl font-bold">{value}</p>
      <p className="text-xs text-gray-400">{label}</p>
    </div>
  )
}

const KINDS: { kind: ReminderKind; label: string }[] = [
  { kind: 'streak', label: 'Recordatorio de racha (si aún no has practicado)' },
  { kind: 'daily', label: 'Puzzle del día' },
  { kind: 'reviews', label: 'Repasos pendientes' },
]

function ReminderPanel() {
  const [s, setS] = useState<ReminderSettings | null>(null)
  const [perm, setPerm] = useState(permissionState())
  const [msg, setMsg] = useState('')
  const sync = useSyncState()
  const platform = notifyPlatform()

  useEffect(() => {
    getReminderSettings().then(setS)
  }, [])
  if (!s) return null

  const save = async (next: ReminderSettings) => {
    setS(next)
    await setReminderSettings(next)
  }
  const toggle = async () => {
    if (!s.enabled) {
      const ok = await requestPermission()
      setPerm(permissionState())
      if (!ok) {
        setMsg('El navegador no dio permiso para notificar. Actívalo en los ajustes del sitio.')
        return
      }
      setMsg('')
    }
    await save({ ...s, enabled: !s.enabled })
  }

  return (
    <section className="card">
      <h2 className="text-lg">Recordatorios</h2>
      {platform === 'none' ? (
        <p className="text-sm text-gray-400">Este navegador no admite notificaciones.</p>
      ) : (
        <>
          <label className="mt-2 flex items-center gap-2">
            <input type="checkbox" checked={s.enabled} onChange={toggle} />
            Activar recordatorios
          </label>
          <div className={`mt-2 space-y-2 ${s.enabled ? '' : 'opacity-50'}`}>
            {KINDS.map(({ kind, label }) => (
              <div key={kind} className="flex flex-wrap items-center gap-2 text-sm">
                <label className="flex min-w-64 items-center gap-2">
                  <input
                    type="checkbox"
                    disabled={!s.enabled}
                    checked={s[kind].on}
                    onChange={(e) => save({ ...s, [kind]: { ...s[kind], on: e.target.checked } })}
                  />
                  {label}
                </label>
                <select
                  className="input py-1"
                  disabled={!s.enabled || !s[kind].on}
                  value={s[kind].hour}
                  onChange={(e) => save({ ...s, [kind]: { ...s[kind], hour: Number(e.target.value) } })}
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>
                      {String(h).padStart(2, '0')}:00
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              className="btn"
              disabled={perm !== 'granted' && platform === 'web'}
              onClick={() => showNotification('♞ Jaque', 'Así se verán tus recordatorios.', 'home', 'jaque-test')}
            >
              Probar notificación
            </button>
          </div>
          {msg && <p className="mt-2 text-sm text-red-300">{msg}</p>}
          <p className="mt-2 text-xs text-gray-500">
            {platform === 'native'
              ? 'App móvil: los avisos se programan en el teléfono y llegan aunque la app esté cerrada.'
              : pushAvailable() && sync.user
                ? 'Con tu cuenta, los avisos llegan por Web Push aunque cierres la app.'
                : 'En el navegador los avisos llegan con la app abierta o instalada (PWA). ' +
                  (pushAvailable() ? 'Entra en tu cuenta para recibirlos también con la app cerrada.' : 'Con cuenta y Web Push configurado llegarían también con la app cerrada.')}
          </p>
        </>
      )}
    </section>
  )
}
