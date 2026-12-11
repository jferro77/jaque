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
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded bg-gray-800 p-4">
          <h2 className="text-lg font-semibold">🔥 Racha</h2>
          <p className="text-4xl font-bold">
            {s.current} <span className="text-base font-normal text-gray-400">{s.current === 1 ? 'día' : 'días'}</span>
          </p>
          <p className="text-sm text-gray-400">
            Mejor racha: {s.longest} · Congeladores: {'🧊'.repeat(s.freezes)}
            <span className="opacity-30">{'🧊'.repeat(MAX_FREEZES - s.freezes)}</span>
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Cualquier actividad cuenta para la racha. Cada {FREEZE_EVERY} días seguidos ganas un congelador (máx. {MAX_FREEZES}); si un día
            no practicas, se gasta solo y la racha sigue.
          </p>
          <div className="mt-3 grid max-w-xs grid-cols-7 gap-1 text-center text-xs">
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
                    ? 'bg-green-600'
                    : xp > 0
                      ? 'bg-orange-600'
                      : frozen.has(d)
                        ? 'bg-sky-700'
                        : 'bg-gray-700'
              return (
                <span
                  key={d}
                  title={`${d}: ${xp} XP${frozen.has(d) ? ' (congelador)' : ''}`}
                  className={`flex aspect-square items-center justify-center rounded ${cls} ${d === g.today ? 'ring-2 ring-white' : ''}`}
                >
                  {d > g.today ? '' : frozen.has(d) ? '🧊' : Number(d.slice(8))}
                </span>
              )
            })}
          </div>
          <p className="mt-2 text-xs text-gray-500">
            <span className="text-green-500">■</span> objetivo cumplido · <span className="text-orange-500">■</span> actividad ·{' '}
            <span className="text-sky-500">■</span> congelador
          </p>
        </div>

        <div className="rounded bg-gray-800 p-4">
          <h2 className="text-lg font-semibold">⭐ Experiencia</h2>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Hoy" value={`${g.xp.today}/${g.goal}`} />
            <Stat label="7 días" value={g.xp.week} />
            <Stat label="Total" value={g.xp.total} />
          </div>
          <p className="mt-3 text-sm text-gray-400">Objetivo diario</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {GOALS.map((x) => (
              <button key={x.xp} className={`btn ${g.goal === x.xp ? 'btn-active' : ''}`} onClick={() => setGoal(x.xp)}>
                {x.name} · {x.xp} XP
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-500">
            Puzzle resuelto 8 XP · lección 20 · puzzle del día 20 · línea de aperturas 3+ · error corregido 6 · contrarreloj 2 por puzzle.
          </p>
          <h3 className="mt-4 font-semibold">Récords</h3>
          <div className="mt-1 grid grid-cols-2 gap-2 text-sm">
            {(Object.keys(RUN_MODES) as RunMode[]).map((m) => (
              <div key={m} className="rounded bg-gray-900 px-2 py-1">
                {RUN_MODES[m].name}: <b>{g.best[m]}</b>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">
          🏆 Logros <span className="text-sm font-normal text-gray-400">({unlockedCount}/{ACHIEVEMENTS.length})</span>
        </h2>
        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((a) => {
            const at = g.unlocked.get(a.id)
            const p = progress(a, g.stats)
            return (
              <div key={a.id} className={`flex gap-3 rounded p-3 ${at ? 'bg-gray-800' : 'bg-gray-800/50 text-gray-500'}`}>
                <span className={`text-2xl ${at ? '' : 'opacity-30 grayscale'}`}>{a.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{a.name}</p>
                  <p className="text-xs">{a.description}</p>
                  {at ? (
                    <p className="text-xs text-green-400">{new Date(at).toLocaleDateString('es-ES')}</p>
                  ) : (
                    <div className="mt-1 h-1.5 overflow-hidden rounded bg-gray-700">
                      <div className="h-full bg-yellow-600" style={{ width: `${Math.round(p * 100)}%` }} />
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
    <div className="rounded bg-gray-900 p-2">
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
    <section className="rounded bg-gray-800 p-4">
      <h2 className="text-lg font-semibold">🔔 Recordatorios</h2>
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
