import Icon from '../../ui/Icon'
import { ScreenTitle } from '../../ui/game'
import { useEffect, useState } from 'react'
import { ACHIEVEMENTS } from '../../lib/achievements'
import Flame from '../../ui/Flame'
import StreakCalendar, { WeekFlames } from './StreakCalendar'
import type { ReminderKind, ReminderSettings } from '../../lib/reminders'
import { RUN_MODES, type RunMode } from '../../lib/rush'
import { FREEZE_EVERY, MAX_FREEZES } from '../../lib/streak'
import { GOALS, xpByDay } from '../../lib/xp'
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
import { setGoal, useGamiState } from './store'
import Notice from '../../ui/Notice'
import LearningProgress from './LearningProgress'
import LevelPath, { type LevelPathNav } from '../home/LevelPath'
import LevelCard from '../home/LevelCard'
import { CoachSays, GlyphTile, HeroCard } from '../../ui/kit'
import { Medal } from './medals'
import { t } from '../../i18n'
import PlayerCard from '../collection/PlayerCard'
import GhostCard from '../friends/GhostCard'
import RichIcon from '../../ui/RichIcon'


/** Progreso: racha y calendario, XP y objetivo, récords, logros (resumen) y recordatorios. */
export default function ProgressPage({ onAchievements, onCollection, onFriends, onPlacement, pathNav }: { onFriends: () => void; onAchievements: () => void; onCollection: () => void; onPlacement: () => void; pathNav: LevelPathNav }) {
  const { data: g, error, retry } = useGamiState()
  if (!g && error) return <Notice title={t('No se pudo cargar tu progreso')} actions={[{ label: t('Reintentar'), onClick: retry, primary: true }]} />
  if (!g) return <p className="text-gray-400">{t('Cargando…')}</p>
  const s = g.streak
  const byDay = xpByDay(g.events)
  const active = new Set([...byDay].filter(([, xp]) => xp > 0).map(([d]) => d))
  const frozen = new Set(s.frozenDays)
  const got = ACHIEVEMENTS.filter((a) => g.unlocked.has(a.id)).sort((a, b) => (g.unlocked.get(b.id) ?? 0) - (g.unlocked.get(a.id) ?? 0))
  const toNext = FREEZE_EVERY - (s.current % FREEZE_EVERY)

  return (
    <div className="space-y-6">
      <ScreenTitle icon="trophy" color="var(--color-gold)" title={t('Tu progreso')} />
      <div data-tour="progress-level">
        <PlayerCard onCollection={onCollection} onAchievements={onAchievements} />
      </div>
      {/* Diversión F7 · Competición: contra tu semana pasada; con tus amigos, en su pantalla. */}
      <section className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 md:items-start">
        <div data-tour="progress-week">
          <GhostCard />
        </div>
        <button className="card flex w-full items-center gap-4 text-left transition-colors hover:bg-gray-700" onClick={onFriends}>
          <RichIcon name="friends" color="var(--color-sky)" size={48} />
          <span className="min-w-0 flex-1">
            <span className="block font-display text-lg font-bold">{t('Amigos')}</span>
            <span className="block text-sm text-gray-400">{t('Tablón y clasificación')}</span>
          </span>
          <Icon name="arrow" className="text-gray-400" />
        </button>
      </section>
      <section className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
        <div className="space-y-4">
        <HeroCard color="var(--color-flame)" icon="flame">
          <div className="flex items-center gap-4">
            <span className={`grid h-20 w-20 shrink-0 place-items-center rounded-full ${s.activeToday ? 'bg-[#ff7a2e]/25' : 'bg-white/10'}`}>
              <Flame size={52} lit={s.activeToday} />
            </span>
            <div className="min-w-0">
              <p className="figure text-6xl leading-none text-[#c6f432]">{s.current}</p>
              <p className="font-semibold text-white/85">{s.current === 1 ? t('día de racha') : t('días de racha')}</p>
            </div>
          </div>
        </HeroCard>
        <CoachSays mood={s.activeToday ? 'celebra' : s.current > 0 ? 'anima' : 'explica'} size={44}>
          {s.activeToday ? t('¡Hoy ya está!') : s.current > 0 ? t('Practica hoy para mantenerla') : t('Resuelve un puzzle para encenderla')}
        </CoachSays>
        <div className="card space-y-5" data-tour="progress-streak">
          <WeekFlames today={g.today} active={active} frozen={frozen} />
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2.5 rounded-[12px] bg-gray-900 p-3">
              <GlyphTile icon="trophy" color="var(--color-strategy)" size={36} />
              <span>
                <span className="figure block text-xl leading-none">{s.longest}</span>
                <span className="text-xs text-gray-400">{t('mejor racha')}</span>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-[12px] bg-gray-900 p-3" title={t('Cada {every} días seguidos ganas un congelador (máx. {max}); si un día no practicas, se gasta solo.', { every: FREEZE_EVERY, max: MAX_FREEZES })}>
              <span className="flex gap-0.5" aria-label={t('{n} de {max} congeladores', { n: s.freezes, max: MAX_FREEZES })}>
                {Array.from({ length: MAX_FREEZES }, (_, i) => (
                  <RichIcon key={i} name="snow" color="var(--color-sky)" size={22} muted={i >= s.freezes} />
                ))}
              </span>
              <span>
                <span className="block text-sm font-semibold leading-tight">{t('Congeladores')}</span>
                <span className="text-xs text-gray-400">{s.freezes >= MAX_FREEZES ? t('al máximo') : toNext === 1 ? t('otro en 1 día') : t('otro en {n} días', { n: toNext })}</span>
              </span>
            </div>
          </div>
          <StreakCalendar today={g.today} active={active} frozen={frozen} />
        </div>
        </div>

        <div className="space-y-4">
          <button className="card flex w-full items-center gap-4 text-left transition-colors hover:bg-gray-700" onClick={onAchievements} data-tour="progress-achievements">
            <GlyphTile icon="trophy" color="var(--color-strategy)" size={56} />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-lg font-bold">{t('Logros')}</span>
              <span className="block text-sm text-gray-400">
                {t('{done} de {total} medallas', { done: got.length, total: ACHIEVEMENTS.length })}
              </span>
              {got.length > 0 && (
                <span className="mt-1.5 flex gap-1" aria-hidden="true">
                  {got.slice(0, 6).map((a) => (
                    <Medal key={a.id} a={a} at={1} size={30} />
                  ))}
                </span>
              )}
            </span>
            <span className="text-gray-400">
              <Icon name="arrow" />
            </span>
          </button>

          <div className="card" data-tour="progress-goal">
            <h2 className="flex items-center gap-2 text-lg">
              <GlyphTile icon="star" color="var(--color-brand)" size={32} /> {t('Experiencia')}
            </h2>
            {/* La XP de hoy ya se ve en la cabecera y en Inicio: aquí, la semana y el total. */}
            <div className="mt-2 grid grid-cols-2 gap-2 text-center">
              <Stat label={t('XP en 7 días')} value={g.xp.week} />
              <Stat label={t('XP en total')} value={g.xp.total} />
            </div>
            <p className="mt-4 text-sm text-gray-400">{t('Objetivo diario')}</p>
            <div className="mt-1.5 grid grid-cols-2 gap-2" role="radiogroup" aria-label={t('Objetivo diario')}>
              {GOALS.map((x) => (
                <button key={x.xp} role="radio" aria-checked={g.goal === x.xp} aria-label={t('{name}, {xp} XP al día', { name: x.name, xp: x.xp })} className="chip justify-center" onClick={() => setGoal(x.xp)}>
                  {x.name} · {x.xp} XP
                </button>
              ))}
            </div>
            <h3 className="mt-4 flex items-center gap-2 font-semibold">
              <span className="text-[var(--color-tactics)]" aria-hidden="true"><Icon name="bolt" size={18} /></span> {t('Récords')}
            </h3>
            <div className="mt-1 grid grid-cols-2 gap-2 text-sm">
              {(Object.keys(RUN_MODES) as RunMode[]).map((m) => (
                <div key={m} className="flex items-baseline justify-between rounded-[10px] bg-gray-900 px-3 py-2">
                  {RUN_MODES[m].name} <b className="figure text-lg">{g.best[m]}</b>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Diversión F8: el nivel y su gráfico salen de Inicio y viven aquí. */}
      <section className="grid gap-4 lg:grid-cols-2 lg:items-start" data-tour="progress-elo">
        <LevelPath nav={pathNav} />
        <LevelCard onPlacement={onPlacement} />
      </section>
      <LearningProgress />

      <ReminderPanel />
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg bg-gray-900 p-2">
      <p className="figure text-2xl">{value}</p>
      <p className="text-xs text-gray-400">{label}</p>
    </div>
  )
}

const KINDS: { kind: ReminderKind; label: string }[] = [
  { kind: 'streak', label: t('Recordatorio de racha (si aún no has practicado)') },
  { kind: 'daily', label: t('Puzzle del día') },
  { kind: 'reviews', label: t('Repasos pendientes') },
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
        setMsg(t('El navegador no dio permiso para notificar. Actívalo en los ajustes del sitio.'))
        return
      }
      setMsg('')
    }
    await save({ ...s, enabled: !s.enabled })
  }

  return (
    <section className="card" data-tour="progress-reminders">
      <h2 className="flex items-center gap-2 text-lg">
        <GlyphTile icon="clock" color="var(--color-calc)" size={32} /> {t('Recordatorios')}
      </h2>
      {platform === 'none' ? (
        <p className="text-sm text-gray-400">{t('Este navegador no admite notificaciones.')}</p>
      ) : (
        <>
          <label className="mt-2 flex items-center gap-2">
            <input type="checkbox" checked={s.enabled} onChange={toggle} />
            {t('Activar recordatorios')}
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
              onClick={() => showNotification('♞ Jaque', t('Así se verán tus recordatorios.'), 'home', 'jaque-test')}
            >
              {t('Probar notificación')}
            </button>
          </div>
          {msg && <p className="mt-2 text-sm text-red-300">{msg}</p>}
          <p className="mt-2 text-xs text-gray-400">
            {platform === 'native'
              ? t('App móvil: los avisos se programan en el teléfono y llegan aunque la app esté cerrada.')
              : pushAvailable() && sync.user
                ? t('Con tu cuenta, los avisos llegan por Web Push aunque cierres la app.')
                : t('En el navegador los avisos llegan con la app abierta o instalada (PWA).') + ' ' +
                  (pushAvailable() ? t('Entra en tu cuenta para recibirlos también con la app cerrada.') : t('Con cuenta y Web Push configurado llegarían también con la app cerrada.'))}
          </p>
        </>
      )}
    </section>
  )
}
