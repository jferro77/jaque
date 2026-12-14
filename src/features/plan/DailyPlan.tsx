import Icon from '../../ui/Icon'
import { PillarTile } from '../lessons/visual'
import { useEffect, useState } from 'react'
import { setSetting } from '../../lib/db'
import { PILLAR_NAMES, type Pillar } from '../../lib/insights'
import { LEVELS } from '../../lib/levels'
import { RELIABLE_GAMES, type PlanSettings, type PlanTask } from '../../lib/plan'
import { GAMES_EVENT } from '../account/links'
import { SYNCED_EVENT } from '../account/syncStore'
import { XP_EVENT } from '../gamification/store'
import { REVIEWS_EVENT } from '../review/analysisQueue'
import { SOURCE_TEXT } from './level'
import { available, celebrateIfPlanDone, loadTodayPlan, type TodayPlan } from './todayPlan'
import { t } from '../../i18n'

export interface PlanNav {
  onTask: (t: PlanTask) => void
  onLesson: (lessonId: string) => void
  onPractice: (theme: string) => void
  onPlacement: () => void
  onRepertoire: () => void
}

/** Inicio: plan fijo del día (con ✓ en lo hecho) y curso adaptados al nivel, a los ajustes y a tus partidas. */
export default function DailyPlan({ nav, onLevelChange }: { nav: PlanNav; onLevelChange?: () => void }) {
  const [data, setData] = useState<TodayPlan | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let alive = true
    const show = (d: TodayPlan) => {
      if (!alive) return
      setData(d)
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
  const { level, source, plan, course, settings, progress, complete } = data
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
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-2xl">
            {t('Tu plan de hoy')}
            <span
              className={`rounded-full px-2.5 py-0.5 text-sm font-black tabular-nums ${complete ? 'bg-ok text-gray-900' : 'bg-brand-soft text-brand-strong'}`}
              data-testid="plan-count"
              aria-label={t('{done} de {total} tareas hechas', { done: doneCount, total: totalCount })}
            >
              {doneCount}/{totalCount}
            </span>
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            {plan.minutes} min · {t('nivel {id}, {name}', { id: level.id, name: level.name })} ({SOURCE_TEXT[source]})
          </p>
        </div>
        <button className={`btn ml-auto ${showSettings ? 'btn-active' : 'btn-ghost'}`} aria-expanded={showSettings} onClick={() => setShowSettings(!showSettings)}>
          {t('Ajustar plan')}
        </button>
      </div>

      {showSettings && (
        <div className="card grid gap-4 md:grid-cols-3">
          <div className="flex flex-wrap gap-2 md:col-span-3">
            <button className="btn" onClick={nav.onPlacement}>{t('Hacer la prueba de nivel')}</button>
            <button className="btn" onClick={nav.onRepertoire}>{t('Elegir repertorio')}</button>
          </div>
          <label className="text-sm">
            <span className="block text-gray-400">{t('Sesión diaria')}</span>
            <select className="input w-full" value={settings.minutes} onChange={(e) => saveSettings({ ...settings, minutes: Number(e.target.value) as PlanSettings['minutes'] })}>
              {[5, 10, 20].map((m) => (
                <option key={m} value={m}>{t('{n} minutos', { n: m })}</option>
              ))}
            </select>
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

      {plan.focus && (
        <div className="flex items-center gap-3 rounded-[16px] bg-brand-soft p-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-on-brand">
            <Icon name="target" size={22} />
          </span>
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
          <span className="success-burst !left-[44px] !top-[calc(50%-2.5rem)]" aria-hidden="true" />
          <span className="success-check grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#ffe17a] to-[#d99a12] text-3xl shadow-lg">🏆</span>
          <div>
            <p className="font-display text-xl font-extrabold">{t('¡Plan de hoy terminado!')}</p>
            <p className="text-sm font-semibold text-gray-300">{t('Mañana, uno nuevo. ¿Quieres más? Abajo tienes tu curso.')}</p>
          </div>
        </div>
      )}

      <ol className="space-y-2">
        {plan.tasks.map((task, i) => {
          const p = progress[i]
          const ok = !!p?.complete
          return (
            <li key={i}>
              <button
                className={`card group flex w-full items-center gap-4 text-left transition-colors hover:bg-gray-700 ${ok ? 'opacity-75' : ''}`}
                onClick={() => nav.onTask(task)}
                aria-label={`${task.title}${ok ? '. ' + t('Hecha') : ''}`}
              >
                <span
                  className={`figure grid h-10 w-10 shrink-0 place-items-center rounded-full text-lg ${ok ? 'bg-ok text-gray-900 animate-pop' : 'bg-brand-soft text-brand-strong'}`}
                  data-testid={ok ? 'task-done' : undefined}
                >
                  {ok ? <Icon name="check" size={22} /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block font-semibold ${ok ? 'text-gray-300 line-through decoration-2 decoration-ok/70' : ''}`}>{task.title}</span>
                  {ok ? null : <span className="block text-sm text-gray-400">{task.reason}</span>}
                  {!ok && p && p.total > 1 && p.done > 0 && (
                    <span className="mt-1.5 flex items-center gap-2">
                      <span className="h-1.5 w-24 overflow-hidden rounded-full bg-gray-700">
                        <span className="block h-full rounded-full bg-brand" style={{ width: `${(p.done / p.total) * 100}%` }} />
                      </span>
                      <span className="text-xs font-bold text-gray-400 tabular-nums">{p.done}/{p.total}</span>
                    </span>
                  )}
                </span>
                {task.minutes > 0 && !ok && <span className="whitespace-nowrap text-sm text-gray-400">{task.minutes} min</span>}
                <span className="text-gray-500 transition-transform group-hover:translate-x-0.5"><Icon name="arrow" size={20} /></span>
              </button>
            </li>
          )
        })}
      </ol>

      <section className="card">
        <h2 className="mb-1 text-xl">{t('Tu curso, adaptado')}</h2>
        <p className="mb-2 text-sm text-gray-400">
          {t('El orden se adapta a tus partidas.')} <span className="font-bold text-coral">{t('Refuerzo')}</span>{t(': donde más fallas.')}
        </p>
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
      </section>
    </div>
  )
}
