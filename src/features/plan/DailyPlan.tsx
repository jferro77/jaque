import { useEffect, useState } from 'react'
import curriculum from '../../content/curriculum.json'
import { LESSONS } from '../../content/lessons'
import { db, dueCards, getSetting, setSetting } from '../../lib/db'
import { buildReport, PILLAR_NAMES, type Pillar, type Weakness } from '../../lib/insights'
import { LEVELS } from '../../lib/levels'
import { courseOrder, dailyPlan, DEFAULT_PLAN_SETTINGS, type CourseItem, type DailyPlan as Plan, type PlanSettings, type PlanTask } from '../../lib/plan'
import { SYNCED_EVENT } from '../account/syncStore'
import { REVIEWS_EVENT } from '../review/analysisQueue'
import { currentLevel, SOURCE_TEXT, type LevelSource } from './level'

export interface PlanNav {
  onTask: (t: PlanTask) => void
  onLesson: (lessonId: string) => void
  onPractice: (theme: string) => void
  onPlacement: () => void
  onRepertoire: () => void
}

const available = new Set(LESSONS.map((l) => l.id))

/** Inicio: plan diario y curso adaptados al nivel, a los ajustes y al análisis de tus partidas. */
export default function DailyPlan({ nav, onLevelChange }: { nav: PlanNav; onLevelChange?: () => void }) {
  const [data, setData] = useState<{
    level: (typeof LEVELS)[number]
    source: LevelSource
    plan: Plan
    course: CourseItem[]
    weaknesses: Weakness[]
    settings: PlanSettings
    chosen: number | null
  } | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const load = async () => {
      const [{ level, source }, settings, chosen, games, reviews, dp, dop, dm, lessons, repCount] = await Promise.all([
        currentLevel(),
        getSetting<PlanSettings>('plan', DEFAULT_PLAN_SETTINGS),
        getSetting<number | null>('level', null),
        db.games.toArray(),
        db.reviews.toArray(),
        dueCards('puzzle'),
        dueCards('opening'),
        dueCards('mistake'),
        db.lessons.toArray(),
        db.repertoire.count(),
      ])
      const byId = new Map(reviews.map((r) => [r.gameId, r]))
      const reviewed = games.filter((g) => byId.has(g.id)).map((g) => ({ game: g, review: byId.get(g.id)! }))
      const report = buildReport(reviewed)
      const input = {
        level: level.id,
        settings: { ...DEFAULT_PLAN_SETTINGS, ...settings, weights: { ...DEFAULT_PLAN_SETTINGS.weights, ...settings.weights } },
        weaknesses: report.weaknesses,
        due: { puzzle: dp.length, opening: dop.length, mistake: dm.length },
        done: new Set(lessons.filter((l) => l.completedAt).map((l) => l.lessonId)),
        available,
        curriculum,
        hasRepertoire: repCount > 0,
        reviewedGames: reviewed.length,
      }
      setData({
        level,
        source,
        plan: dailyPlan(input),
        course: courseOrder(input, 6),
        weaknesses: report.weaknesses,
        settings: input.settings,
        chosen,
      })
    }
    load()
    window.addEventListener(REVIEWS_EVENT, load)
    window.addEventListener(SYNCED_EVENT, load)
    return () => {
      window.removeEventListener(REVIEWS_EVENT, load)
      window.removeEventListener(SYNCED_EVENT, load)
    }
  }, [version])

  if (!data) return <p className="text-gray-400">Preparando tu plan…</p>
  const { level, source, plan, course, settings } = data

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
          <h1 className="text-3xl font-bold">Tu plan de hoy</h1>
          <p className="text-gray-400">
            Nivel {level.id}: {level.name} ({SOURCE_TEXT[source]}) · {plan.minutes} min
          </p>
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          <button className="btn" onClick={nav.onPlacement}>Test de colocación</button>
          <button className="btn" onClick={nav.onRepertoire}>Repertorio</button>
          <button className={`btn ${showSettings ? 'btn-active' : ''}`} onClick={() => setShowSettings(!showSettings)}>Ajustes</button>
        </div>
      </div>

      {showSettings && (
        <div className="grid gap-4 rounded bg-gray-800 p-3 md:grid-cols-3">
          <label className="text-sm">
            <span className="block text-gray-400">Sesión diaria</span>
            <select className="input w-full" value={settings.minutes} onChange={(e) => saveSettings({ ...settings, minutes: Number(e.target.value) as PlanSettings['minutes'] })}>
              {[5, 10, 20].map((m) => (
                <option key={m} value={m}>{m} minutos</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="block text-gray-400">Nivel</span>
            <select className="input w-full" value={data.chosen ?? ''} onChange={(e) => chooseLevel(e.target.value ? Number(e.target.value) : null)}>
              <option value="">Automático</option>
              {LEVELS.map((l) => (
                <option key={l.id} value={l.id}>{l.id}. {l.name}</option>
              ))}
            </select>
          </label>
          <div className="text-sm md:row-span-2">
            <span className="block text-gray-400">Peso de cada pilar</span>
            {(Object.keys(PILLAR_NAMES) as Pillar[]).map((p) => (
              <label key={p} className="flex items-center gap-2">
                <span className="w-36">{PILLAR_NAMES[p]}</span>
                <input
                  type="range"
                  min={0.5}
                  max={2}
                  step={0.25}
                  value={settings.weights[p]}
                  onChange={(e) => saveSettings({ ...settings, weights: { ...settings.weights, [p]: Number(e.target.value) } })}
                />
                <span className="w-8 text-right">{settings.weights[p]}×</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {plan.focus && (
        <div className="rounded border border-amber-500/40 bg-amber-500/10 p-3">
          <p className="font-semibold">Foco de hoy: {plan.focus.label.toLowerCase()}</p>
          <p className="text-sm text-gray-300">{plan.focus.detail}</p>
        </div>
      )}

      <ol className="space-y-2">
        {plan.tasks.map((t, i) => (
          <li key={i}>
            <button className="flex w-full items-center gap-3 rounded bg-gray-800 p-3 text-left hover:bg-gray-700" onClick={() => nav.onTask(t)}>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-700 font-bold">{i + 1}</span>
              <span className="flex-1">
                <span className="block font-semibold">{t.title}</span>
                <span className="block text-sm text-gray-400">{t.reason}</span>
              </span>
              {t.minutes > 0 && <span className="text-sm text-gray-400">{t.minutes} min</span>}
            </button>
          </li>
        ))}
      </ol>

      <section className="rounded bg-gray-800 p-3">
        <h2 className="mb-2 font-semibold">Tu curso, adaptado</h2>
        <p className="mb-2 text-sm text-gray-400">El temario de tu nivel es el mismo para todos; el orden se adapta a tus partidas y a tus ajustes.</p>
        <ul className="space-y-1">
          {course.map((c) => (
            <li key={c.item.id} className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-mono text-xs text-gray-500">{c.item.id}</span>
              <span className="font-semibold">{c.item.title}</span>
              <span className="text-gray-400">— {c.reason}</span>
              <span className="ml-auto">
                {available.has(c.item.id) ? (
                  <button className="btn text-xs" onClick={() => nav.onLesson(c.item.id)}>Abrir</button>
                ) : c.item.themes[0] ? (
                  <button className="btn text-xs" onClick={() => nav.onPractice(c.item.themes[0])}>Practicar tema</button>
                ) : (
                  <span className="text-xs text-gray-500">próximamente</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
