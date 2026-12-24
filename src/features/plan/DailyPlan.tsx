import Icon, { type IconName } from '../../ui/Icon'
import Coach from '../../ui/Coach'
import { PillarTile } from '../lessons/visual'
import { PILLAR_LOOK, pillarSoft } from '../lessons/look'
import { useEffect, useState } from 'react'
import { setSetting } from '../../lib/db'
import { PILLAR_NAMES, type Pillar } from '../../lib/insights'
import { LEVELS } from '../../lib/levels'
import { RELIABLE_GAMES, type PlanSettings, type PlanTask, type TaskKind, type TaskProgress } from '../../lib/plan'
import { GAMES_EVENT } from '../account/links'
import { SYNCED_EVENT } from '../account/syncStore'
import { XP_EVENT } from '../gamification/store'
import { REVIEWS_EVENT } from '../review/analysisQueue'
import { available, celebrateIfPlanDone, loadTodayPlan, type TodayPlan } from './todayPlan'
import { loadWeekly, type WeeklyView } from './weekly'
import WeeklyCard, { MissionRing } from './WeeklyCard'
import { missionTitle } from './weeklyLook'
import { nextMission, type Mission } from '../../lib/weekly'
import { themeLook } from '../gamification/medalLook'
import { t } from '../../i18n'
import type { DailyMissionKind } from '../../lib/missions'
import { syncMissions, type MissionsView } from '../gamification/sessionStore'
import { DailyRing } from '../gamification/SessionEnd'
import RichIcon from '../../ui/RichIcon'
import TournamentStrip from '../tournament/TournamentStrip'

export interface PlanNav {
  onTask: (t: PlanTask) => void
  onLesson: (lessonId: string) => void
  onPractice: (theme: string) => void
  onPlacement: () => void
  onRepertoire: () => void
  /** NEW-013: abrir la actividad de una misión del reto semanal. */
  onWeekly: (m: Mission, theme: string) => void
  /** Diversión F5: abrir la actividad de una misión diaria. */
  onDaily: (kind: DailyMissionKind) => void
  onTournament: () => void
}

/** Glifo y color de cada tarea: las lecciones toman el de su pilar (id `N1-TAC-01`). */
const TASK_LOOK: Record<TaskKind, { icon: IconName; color: string }> = {
  mistakes: { icon: 'games', color: 'var(--color-analysis)' },
  convert: { icon: 'trophy', color: 'var(--color-middlegame)' },
  analyze: { icon: 'analysis', color: 'var(--color-analysis)' },
  openings: { icon: 'openings', color: 'var(--color-openings)' },
  learnLine: { icon: 'openings', color: 'var(--color-openings)' },
  repertoire: { icon: 'openings', color: 'var(--color-openings)' },
  review: { icon: 'refresh', color: 'var(--color-tactics)' },
  lessonReview: { icon: 'refresh', color: 'var(--color-calc)' },
  puzzles: { icon: 'puzzles', color: 'var(--color-tactics)' },
  lesson: { icon: 'lessons', color: 'var(--color-brand)' },
  vision: { icon: 'eye', color: 'var(--color-calc)' },
  game: { icon: 'knight', color: 'var(--color-gold)' },
}
function taskLook(task: PlanTask) {
  const pillar = task.kind === 'lesson' ? task.lessonId?.split('-')[1] : undefined
  const p = pillar ? PILLAR_LOOK[pillar] : undefined
  return p ? { icon: p.icon, color: p.color } : TASK_LOOK[task.kind]
}

/** Inicio: plan fijo del día (con ✓ en lo hecho) y curso adaptados al nivel, a los ajustes y a tus partidas. */
export default function DailyPlan({ nav, onLevelChange }: { nav: PlanNav; onLevelChange?: () => void }) {
  const [data, setData] = useState<TodayPlan | null>(null)
  const [weekly, setWeekly] = useState<WeeklyView | null>(null)
  const [daily, setDaily] = useState<MissionsView | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let alive = true
    const show = (d: TodayPlan) => {
      if (!alive) return
      setData(d)
      // NEW-013: el reto semanal se lee tras el plan (usa su nivel y tus debilidades); si falla, el plan sigue igual.
      loadWeekly(d).then((w) => alive && setWeekly(w), () => {})
      // Diversión F5: misiones de hoy (cobra las cumplidas que falten, p. ej. el objetivo diario).
      syncMissions().then((m) => alive && setDaily(m), () => {})
      // Tareas que no dan XP (elegir repertorio, p. ej.) también cierran el plan: se celebra al verlo (una vez al día).
      if (d.complete) void celebrateIfPlanDone().catch(() => {})
    }
    loadTodayPlan(version > 0).then(show)
    // GAMES_EVENT: al conectar una cuenta o importar partidas, el plan (y su nivel) cambian sin recargar (M-11).
    // XP_EVENT: cada actividad marca su tarea.
    const evs = [GAMES_EVENT, REVIEWS_EVENT, SYNCED_EVENT, XP_EVENT]
    const reload = () => loadTodayPlan().then(show)
    evs.forEach((e) => window.addEventListener(e, reload))
    return () => {
      alive = false
      evs.forEach((e) => window.removeEventListener(e, reload))
    }
  }, [version])

  if (!data) return <p className="text-gray-400">{t('Preparando tu plan…')}</p>
  const { level, plan, course, settings, progress, complete } = data
  const doneCount = plan.tasks.filter((t, i) => t.kind !== 'analyze' && progress[i]?.complete).length
  const totalCount = plan.tasks.filter((t) => t.kind !== 'analyze').length

  const saveSettings = async (s: PlanSettings) => {
    await setSetting('plan', s)
    setVersion((v) => v + 1)
  }
  const chooseLevel = async (id: number | null) => {
    await setSetting('level', id)
    setVersion((v) => v + 1)
    onLevelChange?.()
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2.5 whitespace-nowrap text-2xl">
            {t('Tu plan de hoy')}
            <span
              className={`figure rounded-full px-2.5 py-0.5 text-sm tabular-nums ${complete ? 'bg-ok text-gray-900' : 'bg-brand-soft text-brand-strong'}`}
              data-testid="plan-count"
            >
              {/* F9: un aria-label en un span sin rol no se lee; la cifra visual va oculta y la frase, solo para el lector. */}
              <span aria-hidden="true">{doneCount}/{totalCount}</span>
              <span className="sr-only">{`, ${t('{done} de {total} tareas hechas', { done: doneCount, total: totalCount })}`}</span>
            </span>
          </h2>
          <p className="mt-1 flex items-center gap-3 text-sm font-semibold text-gray-400">
            <span className="flex items-center gap-1"><Icon name="clock" size={16} /> {plan.minutes} min</span>
            <span className="flex items-center gap-1.5">
              <span className="figure grid size-5 place-items-center rounded-md bg-brand text-xs text-on-brand">{level.id}</span>
              {level.name}
            </span>
          </p>
        </div>
        <button
          className={`btn ml-auto shrink-0 px-3 ${showSettings ? 'btn-active' : 'btn-ghost'}`}
          data-tour="home-adjust"
          aria-expanded={showSettings}
          aria-label={t('Ajustar plan')}
          title={t('Ajustar plan')}
          onClick={() => setShowSettings(!showSettings)}
        >
          <Icon name="sliders" size={20} />
          <span className="hidden sm:inline">{t('Ajustar plan')}</span>
        </button>
      </div>
        <div className="flex w-full gap-1.5" aria-hidden="true">
          {plan.tasks
            .filter((task) => task.kind !== 'analyze')
            .map((task, i) => {
              const ok = !!progress[plan.tasks.indexOf(task)]?.complete
              return <span key={i} className={`h-2 flex-1 rounded-full transition-colors duration-500 ${ok ? 'bg-ok' : 'bg-gray-700'}`} />
            })}
        </div>
        {(daily || weekly) && (
          // Diversión F5: misiones de hoy y reto semanal en el mismo bloque, con los mismos anillos.
          <section className="space-y-3" data-testid="missions" data-tour="home-missions" aria-label={t('Misiones')}>
            {daily && daily.missions.length > 0 && (
              <div className="rounded-[var(--radius-card)] bg-gray-800 p-3" data-testid="daily-missions">
                <p className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-400">
                  <RichIcon name="target" color="var(--color-flame)" size={20} />
                  {t('Misiones de hoy')}
                  <span className="figure ml-auto rounded-full bg-gray-900/40 px-2.5 py-0.5 text-sm tabular-nums text-gray-100">
                    {daily.missions.filter((m) => m.complete).length}/{daily.missions.length}
                  </span>
                </p>
                <div className="grid grid-cols-3 gap-1">
                  {daily.missions.map((m) => (
                    <DailyRing key={m.kind} m={m} onClick={() => nav.onDaily(m.kind)} />
                  ))}
                </div>
              </div>
            )}
            {weekly && <WeeklyCard w={weekly} onMission={(m) => nav.onWeekly(m, weekly.state.theme)} />}
          </section>
        )}
      </div>

      {showSettings && (
        <div className="card grid gap-4 md:grid-cols-3">
          <div className="flex flex-wrap gap-2 md:col-span-3">
            <button className="btn" onClick={nav.onPlacement}>{t('Hacer la prueba de nivel')}</button>
            <button className="btn" onClick={nav.onRepertoire}>{t('Elegir repertorio')}</button>
          </div>
          <label className="text-sm">
            <span className="block text-gray-400">{t('Sesión diaria')}</span>
            <select className="input w-full" value={settings.minutes} disabled={data.prepMinutes !== null} onChange={(e) => saveSettings({ ...settings, minutes: Number(e.target.value) as PlanSettings['minutes'] })}>
              {[5, 10, 20].map((m) => (
                <option key={m} value={m}>{t('{n} minutos', { n: m })}</option>
              ))}
            </select>
            {data.prepMinutes !== null && <span className="mt-1 block text-gray-400">{t('Ahora manda tu torneo: {n} min al día.', { n: data.prepMinutes })}</span>}
          </label>
          <label className="text-sm">
            <span className="block text-gray-400">{t('Nivel')}</span>
            <select className="input w-full" value={data.chosen ?? ''} onChange={(e) => chooseLevel(e.target.value ? Number(e.target.value) : null)}>
              <option value="">{t('Automático')}</option>
              {LEVELS.map((l) => (
                <option key={l.id} value={l.id}>{l.id}. {l.name}</option>
              ))}
            </select>
          </label>
          <div className="text-sm md:row-span-2">
            <span className="block text-gray-400">{t('Peso de cada pilar')}</span>
            {(Object.keys(PILLAR_NAMES) as Pillar[]).map((p) => (
              <label key={p} className="flex items-center gap-2">
                <span className="w-36 shrink-0">{PILLAR_NAMES[p]}</span>
                <input
                  className="min-w-0 flex-1 accent-[var(--color-brand)]"
                  aria-label={t('Peso de {pillar}', { pillar: PILLAR_NAMES[p] })}
                  type="range"
                  min={0.5}
                  max={2}
                  step={0.25}
                  value={settings.weights[p]}
                  onChange={(e) => saveSettings({ ...settings, weights: { ...settings.weights, [p]: Number(e.target.value) } })}
                />
                <span className="w-10 text-right tabular-nums">{settings.weights[p]}×</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {data.tournaments.length > 0 && <TournamentStrip cups={data.tournaments} onClick={nav.onTournament} />}

      {plan.focus && (
        <div className="flex items-center gap-3 rounded-[var(--radius-card)] bg-brand-soft p-4">
          <Coach mood="pista" size={52} className="shrink-0" />
          <div className="min-w-0">
            <p className="font-display text-lg font-bold">{t('Hoy entrenamos: {focus}', { focus: plan.focus.label.toLowerCase() })}</p>
            <p className="text-sm text-gray-300">{plan.focus.detail}</p>
            {data.reviewedGames < RELIABLE_GAMES && (
              <p className="mt-1 text-xs font-semibold text-gray-400" data-testid="plan-tentative">
                {data.reviewedGames === 1
                  ? t('Orientativo: sale de 1 partida analizada. Con {min} o más será fiable.', { min: RELIABLE_GAMES })
                  : t('Orientativo: sale de {n} partidas analizadas. Con {min} o más será fiable.', { n: data.reviewedGames, min: RELIABLE_GAMES })}
              </p>
            )}
          </div>
        </div>
      )}

      {complete && (
        <div className="relative flex items-center gap-4 overflow-hidden rounded-[18px] bg-ok-soft p-4 animate-pop" data-testid="plan-done">
          <span className="success-burst !left-[48px] !top-[calc(50%-2.5rem)]" aria-hidden="true" />
          <Coach mood="celebra" size={64} className="relative shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="font-display text-xl font-bold">{t('¡Plan de hoy terminado!')}</p>
            <p className="text-sm font-semibold text-gray-300">{t('Mañana, uno nuevo.')}</p>
          </div>
          <span className="success-check grid size-12 shrink-0 place-items-center rounded-full bg-ok text-gray-900">
            <Icon name="trophy" size={26} />
          </span>
        </div>
      )}

      <TaskList tasks={plan.tasks} progress={progress} onTask={nav.onTask} />

      {weekly && <WeeklySuggestion w={weekly} onMission={(m) => nav.onWeekly(m, weekly.state.theme)} />}

      {/* Diversión F8: menos tarjetas en Inicio; el curso adaptado se ve al ajustar el plan (y en el mapa de Lecciones). */}
      {showSettings && <section className="card">
        <h2 className="mb-2 text-xl">{t('Tu curso, adaptado')}</h2>
        <ul>
          {course.map((c) => (
            <li key={c.item.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-gray-700 py-2.5 text-sm first:border-0">
              <PillarTile pillar={c.item.pillar} size={32} />
              <span className="min-w-0 flex-1 font-semibold">{c.item.title}</span>
              {c.weak && (
                <span className="rounded-full bg-coral-soft px-2 py-0.5 text-xs font-bold text-coral" title={c.reason}>
                  {t('Refuerzo')}
                </span>
              )}
              <span>
                {available.has(c.item.id) ? (
                  <button className="btn text-xs" onClick={() => nav.onLesson(c.item.id)}>{t('Abrir')}</button>
                ) : c.item.themes[0] ? (
                  <button className="btn text-xs" onClick={() => nav.onPractice(c.item.themes[0])}>{t('Practicar tema')}</button>
                ) : (
                  <span className="text-xs text-gray-400">{t('próximamente')}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>}
    </div>
  )
}

/** Tareas del plan con lo que llevan (Inicio y Torneo). */
export function TaskList({ tasks, progress, onTask }: { tasks: PlanTask[]; progress: TaskProgress[]; onTask: (t: PlanTask) => void }) {
  return (
    <ol className="space-y-2" data-tour="home-tasks">
      {tasks.map((task, i) => {
        const p = progress[i]
        const ok = !!p?.complete
        const look = taskLook(task)
        return (
          <li key={i} className="animate-rise" style={{ animationDelay: `${i * 40}ms` }}>
            <button
              className={`card group flex w-full items-center gap-3 !py-3 text-left transition-colors hover:bg-gray-700 ${ok ? 'opacity-75' : ''}`}
              onClick={() => onTask(task)}
              aria-label={`${task.title}${ok ? '. ' + t('Hecha') : ''}`}
            >
              <span
                className={`grid size-11 shrink-0 place-items-center rounded-[30%] ${ok ? 'bg-ok text-gray-900 animate-pop' : ''}`}
                style={ok ? undefined : { color: look.color, background: pillarSoft(look.color), boxShadow: `inset 0 0 0 1.5px ${pillarSoft(look.color, 40)}` }}
                data-testid={ok ? 'task-done' : undefined}
              >
                <Icon name={ok ? 'check' : look.icon} size={22} />
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block font-semibold ${ok ? 'text-gray-300 line-through decoration-2 decoration-ok/70' : ''}`}>{task.title}</span>
                {ok ? null : <span className="block text-sm text-gray-400">{task.reason}</span>}
                {!ok && p && p.total > 1 && p.done > 0 && (
                  <span className="mt-1.5 flex items-center gap-2">
                    <span className="h-1.5 w-24 overflow-hidden rounded-full bg-gray-700">
                      <span className="block h-full rounded-full" style={{ width: `${(p.done / p.total) * 100}%`, background: look.color }} />
                    </span>
                    <span className="text-xs font-bold text-gray-400 tabular-nums">{p.done}/{p.total}</span>
                  </span>
                )}
              </span>
              {task.minutes > 0 && !ok && <span className="figure whitespace-nowrap rounded-full bg-gray-900 px-2 py-0.5 text-xs text-gray-300">{task.minutes} min</span>}
              <span className="text-gray-500 transition-transform group-hover:translate-x-0.5"><Icon name="arrow" size={20} /></span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}

/** NEW-013: la siguiente misión del reto, como tarea sugerida al final del plan (no cuenta para terminarlo). */
function WeeklySuggestion({ w, onMission }: { w: WeeklyView; onMission: (m: Mission) => void }) {
  const m = nextMission(w.missions)
  if (!m) return null
  const look = themeLook(w.state.theme)
  return (
    <button
      className="card group flex w-full items-center gap-4 border-2 border-dashed text-left transition-colors hover:bg-gray-700"
      style={{ borderColor: pillarSoft(look.color, 45) }}
      onClick={() => onMission(m)}
      data-testid="weekly-suggested"
    >
      <MissionRing m={m} color={look.color} size={44} />
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold uppercase tracking-wide text-gray-400">{t('Reto semanal')}</span>
        <span className="block font-semibold">{missionTitle(m, w.state.theme)}</span>
      </span>
      <span className="text-gray-500 transition-transform group-hover:translate-x-0.5"><Icon name="arrow" size={20} /></span>
    </button>
  )
}
