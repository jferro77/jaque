import Icon from '../../ui/Icon'
import { PillarTile } from '../lessons/visual'
import { useEffect, useState } from 'react'
import curriculum from '../../content/curriculum.json'
import { LESSONS } from '../../content/lessons'
import { loadRepertoires, type RepSlot } from '../../content/repertoires'
import { db, dueCards, getSetting, setSetting } from '../../lib/db'
import { buildReport, PILLAR_NAMES, type Pillar, type Weakness } from '../../lib/insights'
import { LEVELS } from '../../lib/levels'
import { courseOrder, dailyPlan, DEFAULT_PLAN_SETTINGS, expressPending, RELIABLE_GAMES, type CourseItem, type DailyPlan as Plan, type PlanSettings, type PlanTask } from '../../lib/plan'
import { GAMES_EVENT } from '../account/links'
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
const lessonTitle = new Map(LESSONS.map((l) => [l.id, l.title]))

/** Lecciones de aperturas de las opciones de repertorio elegidas (blancas, contra 1.e4, contra 1.d4). */
async function openingLessonsFor(choice: Partial<Record<RepSlot, string>>) {
  if (!Object.values(choice).some(Boolean)) return []
  const REPERTOIRES = await loadRepertoires()
  const ids = (['white', 'vsE4', 'vsD4'] as RepSlot[]).flatMap((s) => REPERTOIRES.find((o) => o.id === choice[s])?.lessons ?? [])
  return [...new Set(ids)].filter((id) => lessonTitle.has(id)).map((id) => ({ id, title: lessonTitle.get(id)! }))
}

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
    /** Partidas analizadas en las que se basa el foco (M-02: «orientativo» con pocas). */
    reviewedGames: number
  } | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const load = async () => {
      const [{ level, source }, settings, chosen, games, reviews, dp, dop, dm, dl, lessons, repLines, openingCards, repChoice] = await Promise.all([
        currentLevel(),
        getSetting<PlanSettings>('plan', DEFAULT_PLAN_SETTINGS),
        getSetting<number | null>('level', null),
        db.games.toArray(),
        db.reviews.toArray(),
        dueCards('puzzle'),
        dueCards('opening'),
        dueCards('mistake'),
        dueCards('lesson'),
        db.lessons.toArray(),
        db.repertoire.toArray(),
        db.cards.where('kind').equals('opening').toArray(),
        getSetting<Partial<Record<RepSlot, string>>>('repertoireChoice', {}),
      ])
      const byId = new Map(reviews.map((r) => [r.gameId, r]))
      const reviewed = games.filter((g) => byId.has(g.id)).map((g) => ({ game: g, review: byId.get(g.id)! }))
      const report = buildReport(reviewed)
      const done = new Set(lessons.filter((l) => l.completedAt).map((l) => l.lessonId))
      const learned = new Set(openingCards.map((c) => c.ref))
      const input = {
        level: level.id,
        settings: { ...DEFAULT_PLAN_SETTINGS, ...settings, weights: { ...DEFAULT_PLAN_SETTINGS.weights, ...settings.weights } },
        weaknesses: report.weaknesses,
        due: { puzzle: dp.length, opening: dop.length, mistake: dm.length, lesson: dl.length },
        done,
        available,
        curriculum,
        hasRepertoire: repLines.length > 0,
        unlearnedLines: repLines.filter((l) => !learned.has(l.id)).length,
        // M-10: quien entra en un nivel 2+ sin haberlo elegido a mano repasa antes la base del anterior.
        express:
          source === 'elegido'
            ? []
            : expressPending(level.id, done, available).map((id) => ({ id, title: lessonTitle.get(id)! })),
        reviewedGames: reviewed.length,
        importedGames: games.length,
        openingLessons: await openingLessonsFor(repChoice),
      }
      setData({
        level,
        source,
        plan: dailyPlan(input),
        course: courseOrder(input, 6),
        weaknesses: report.weaknesses,
        settings: input.settings,
        chosen,
        reviewedGames: reviewed.length,
      })
    }
    load()
    // GAMES_EVENT: al conectar una cuenta o importar partidas, el plan (y su nivel) cambian sin recargar (M-11).
    const evs = [GAMES_EVENT, REVIEWS_EVENT, SYNCED_EVENT]
    evs.forEach((e) => window.addEventListener(e, load))
    return () => evs.forEach((e) => window.removeEventListener(e, load))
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
          <h2 className="text-2xl">Tu plan de hoy</h2>
          <p className="mt-1 text-sm text-gray-400">
            {plan.minutes} minutos · nivel {level.id}, {level.name} ({source === 'test' ? 'según tu prueba de nivel' : SOURCE_TEXT[source]})
          </p>
        </div>
        <button className={`btn ml-auto ${showSettings ? 'btn-active' : 'btn-ghost'}`} aria-expanded={showSettings} onClick={() => setShowSettings(!showSettings)}>
          Ajustar plan
        </button>
      </div>

      {showSettings && (
        <div className="card grid gap-4 md:grid-cols-3">
          <div className="flex flex-wrap gap-2 md:col-span-3">
            <button className="btn" onClick={nav.onPlacement}>Hacer la prueba de nivel</button>
            <button className="btn" onClick={nav.onRepertoire}>Elegir repertorio</button>
          </div>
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
                <span className="w-36 shrink-0">{PILLAR_NAMES[p]}</span>
                <input
                  className="min-w-0 flex-1 accent-[var(--color-brand)]"
                  aria-label={`Peso de ${PILLAR_NAMES[p]}`}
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
            <p className="font-display text-lg font-bold">Hoy entrenamos: {plan.focus.label.toLowerCase()}</p>
            <p className="text-sm text-gray-300">{plan.focus.detail}</p>
            {data.reviewedGames < RELIABLE_GAMES && (
              <p className="mt-1 text-xs font-semibold text-gray-400" data-testid="plan-tentative">
                Orientativo: sale de {data.reviewedGames} {data.reviewedGames === 1 ? 'partida analizada' : 'partidas analizadas'}. Con {RELIABLE_GAMES} o más será fiable.
              </p>
            )}
          </div>
        </div>
      )}

      <ol className="space-y-2">
        {plan.tasks.map((t, i) => (
          <li key={i}>
            <button className="card group flex w-full items-center gap-4 text-left transition-colors hover:bg-gray-700" onClick={() => nav.onTask(t)}>
              <span className="figure grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-lg text-brand-strong">{i + 1}</span>
              <span className="flex-1">
                <span className="block font-semibold">{t.title}</span>
                <span className="block text-sm text-gray-400">{t.reason}</span>
              </span>
              {t.minutes > 0 && <span className="whitespace-nowrap text-sm text-gray-400">{t.minutes} min</span>}
              <span className="text-gray-500 transition-transform group-hover:translate-x-0.5"><Icon name="arrow" size={20} /></span>
            </button>
          </li>
        ))}
      </ol>

      <section className="card">
        <h2 className="mb-1 text-xl">Tu curso, adaptado</h2>
        <p className="mb-2 text-sm text-gray-400">
          El orden se adapta a tus partidas. <span className="font-bold text-coral">Refuerzo</span>: donde más fallas.
        </p>
        <ul>
          {course.map((c) => (
            <li key={c.item.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-gray-700 py-2.5 text-sm first:border-0">
              <PillarTile pillar={c.item.pillar} size={32} />
              <span className="min-w-0 flex-1 font-semibold">{c.item.title}</span>
              {!c.reason.startsWith('Siguiente') && (
                <span className="rounded-full bg-coral-soft px-2 py-0.5 text-xs font-bold text-coral" title={c.reason}>
                  Refuerzo
                </span>
              )}
              <span>
                {available.has(c.item.id) ? (
                  <button className="btn text-xs" onClick={() => nav.onLesson(c.item.id)}>Abrir</button>
                ) : c.item.themes[0] ? (
                  <button className="btn text-xs" onClick={() => nav.onPractice(c.item.themes[0])}>Practicar tema</button>
                ) : (
                  <span className="text-xs text-gray-400">próximamente</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
