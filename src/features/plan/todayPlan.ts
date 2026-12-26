import curriculum from '../../content/curriculum.json'
import { LESSONS } from '../../content/lessons'
import { loadRepertoires, type RepSlot } from '../../content/repertoires'
import { db, dueCards, getSetting, setSetting } from '../../lib/db'
import { loadGameDigest } from '../../lib/gameDigest'
import type { Weakness } from '../../lib/insights'
import { LEVELS } from '../../lib/levels'
import {
  carryOverPlan,
  courseOrder,
  dailyPlan,
  DEFAULT_PLAN_SETTINGS,
  expressPending,
  nextTask,
  planComplete,
  planProgress,
  samePlanDay,
  type CourseItem,
  type DailyPlan,
  type DayPlan,
  type PlanSettings,
  type PlanTask,
  type TaskProgress,
} from '../../lib/plan'
import { dayKey } from '../../lib/xp'
import { celebrate } from '../../ui/celebrate'
import { currentLevel, type LevelSource } from './level'
import { pendingSpots } from '../../lib/convert'
import { t } from '../../i18n'
import { activeOn, combine, prepFocus, prepKey, prepPlan, type Tournament } from '../../lib/tournament'
import { loadTournaments, saveTournament } from '../tournament/store'
import { daySummary, type DaySummary } from '../../lib/daySummary'

export const available = new Set(LESSONS.map((l) => l.id))
const lessonTitle = new Map(LESSONS.map((l) => [l.id, l.title]))

/** Lecciones de aperturas de las opciones de repertorio elegidas (blancas, contra 1.e4, contra 1.d4). */
async function openingLessonsFor(choice: Partial<Record<RepSlot, string>>) {
  if (!Object.values(choice).some(Boolean)) return []
  const REPERTOIRES = await loadRepertoires()
  const ids = (['white', 'vsE4', 'vsD4'] as RepSlot[]).flatMap((s) => REPERTOIRES.find((o) => o.id === choice[s])?.lessons ?? [])
  return [...new Set(ids)].filter((id) => lessonTitle.has(id)).map((id) => ({ id, title: lessonTitle.get(id)! }))
}

export interface TodayPlan {
  level: (typeof LEVELS)[number]
  source: LevelSource
  /** Plan fijo de hoy (M-11). */
  plan: DailyPlan
  progress: TaskProgress[]
  complete: boolean
  course: CourseItem[]
  weaknesses: Weakness[]
  settings: PlanSettings
  chosen: number | null
  /** Partidas analizadas en las que se basa el foco (M-02: «orientativo» con pocas). */
  reviewedGames: number
  /** Ventajas de tus partidas pendientes de rematar (NEW-003; el reto semanal las propone). */
  convertDue: number
  /** Torneos en preparación, el más cercano primero: el plan de hoy es el suyo. */
  tournaments: Tournament[]
  /** Minutos que marca su intensidad (null: los del plan diario). */
  prepMinutes: number | null
}

/** Clave del plan guardado. Va en ajustes: se sincroniza, así el plan es el mismo en todos tus dispositivos. */
const PLAN_KEY = 'dayPlan'
/** Último día en que se celebró terminar el plan. */
const DONE_KEY = 'dayPlanDone'
/** Último nivel visto, para avisar cuando cambia solo (M-01). */
const LEVEL_KEY = 'lastLevel'

/**
 * Plan de hoy: el guardado si es de hoy (y del mismo nivel y duración); si no, uno nuevo que se guarda.
 * `force` lo rehace (al cambiar los ajustes del plan). Cada llamada lee de nuevo: tras un XP, el progreso es el real.
 */
export function loadTodayPlan(force = false): Promise<TodayPlan> {
  return build(force)
}

async function build(force: boolean): Promise<TodayPlan> {
  const today = dayKey()
  const [{ level, source }, settings, chosen, digest, dp, dop, dm, dl, lessons, repLines, openingCards, repChoice, saved, events, linkedAccounts, planned, games] = await Promise.all([
    currentLevel(),
    getSetting<PlanSettings>('plan', DEFAULT_PLAN_SETTINGS),
    getSetting<number | null>('level', null),
    loadGameDigest(),
    dueCards('puzzle'),
    dueCards('opening'),
    dueCards('mistake'),
    dueCards('lesson'),
    db.lessons.toArray(),
    db.repertoire.toArray(),
    db.cards.where('kind').equals('opening').toArray(),
    getSetting<Partial<Record<RepSlot, string>>>('repertoireChoice', {}),
    getSetting<DayPlan | null>(PLAN_KEY, null),
    db.xp.where('day').equals(today).toArray(),
    db.links.count(),
    loadTournaments(),
    db.games.where('playedAt').aboveOrEqual(new Date().setHours(0, 0, 0, 0)).toArray(),
  ])
  void noticeLevelChange(level, source)
  const { report } = digest
  const convertCards = await db.cards.where('kind').equals('convert').toArray()
  const convertDue = pendingSpots(digest.conversions, new Map(convertCards.map((c) => [c.id, c]))).length
  const done = new Set(lessons.filter((l) => l.completedAt).map((l) => l.lessonId))
  const learned = new Set(openingCards.map((c) => c.ref))
  const merged: PlanSettings = { ...DEFAULT_PLAN_SETTINGS, ...settings, weights: { ...DEFAULT_PLAN_SETTINGS.weights, ...settings.weights } }
  const input = {
    level: level.id,
    settings: merged,
    weaknesses: report.weaknesses,
    due: { puzzle: dp.length, opening: dop.length, mistake: dm.length, lesson: dl.length, convert: convertDue },
    done,
    available,
    curriculum,
    hasRepertoire: repLines.length > 0,
    unlearnedLines: repLines.filter((l) => !learned.has(l.id)).length,
    // M-10: quien entra en un nivel 2+ sin haberlo elegido a mano repasa antes la base del anterior.
    express: source === 'elegido' ? [] : expressPending(level.id, done, available).map((id) => ({ id, title: lessonTitle.get(id)! })),
    reviewedGames: digest.reviewed,
    importedGames: digest.imported,
    linkedAccounts,
    openingLessons: await openingLessonsFor(repChoice),
  }
  const activity = { events, done, hasRepertoire: input.hasRepertoire, reviewedGames: digest.reviewed, gamesToday: games.length, games }
  const tournaments = activeOn(planned, today)
  const prep = combine(tournaments, today)
  const key = prep ? prepKey(tournaments) : undefined
  let plan: DailyPlan
  if (!force && samePlanDay(saved, today, level.id, merged.minutes, key)) plan = saved.plan
  else {
    plan = prep
      ? prepPlan(prepFocus(prep, report.weaknesses, digest.reviewed > 0), { ...input, settings: { ...merged, minutes: (prep.minutes ?? merged.minutes) as PlanSettings['minutes'] } }, prep.styles)
      : dailyPlan(input)
    // JQ-016: si ya había plan hoy, lo hecho se conserva (y la celebración sigue siendo alcanzable).
    if (saved?.day === today) plan = carryOverPlan(saved.plan, planProgress(saved.plan.tasks, activity), plan)
    await setSetting(PLAN_KEY, { day: today, level: level.id, minutes: merged.minutes, plan, ...(key && { prep: key }) } satisfies DayPlan)
  }
  const progress = planProgress(plan.tasks, activity)
  return {
    level,
    source,
    plan,
    progress,
    complete: planComplete(plan.tasks, progress),
    course: courseOrder(input, 6),
    weaknesses: report.weaknesses,
    settings: merged,
    chosen,
    reviewedGames: digest.reviewed,
    convertDue,
    tournaments,
    prepMinutes: prep?.minutes ?? null,
  }
}

/** Siguiente tarea pendiente del plan de hoy (B-10), sin la lección que se acaba de terminar. */
export async function nextPlanTask(skipLesson?: string): Promise<PlanTask | undefined> {
  const t = await loadTodayPlan()
  return nextTask(t.plan.tasks, t.progress, skipLesson)
}

let celebrating: Promise<void> = Promise.resolve()

/** Celebra una vez al día terminar el plan (M-11). Se llama tras cada XP y al ver el plan; de una en una. */
export function celebrateIfPlanDone(): Promise<void> {
  celebrating = celebrating.then(checkPlanDone, checkPlanDone)
  return celebrating
}

async function checkPlanDone(): Promise<void> {
  const today_ = await loadTodayPlan()
  if (!today_.complete) return
  const today = dayKey()
  // El plan es el mismo para todos los torneos: el día cuenta en cada uno.
  // (Los días que dura, después del primero, ya no son de preparación.)
  for (const cup of today_.tournaments) if (today <= cup.date && !cup.done.includes(today)) await saveTournament({ ...cup, done: [...cup.done, today] })
  if ((await getSetting<string | null>(DONE_KEY, null)) === today) return
  await setSetting(DONE_KEY, today)
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const [attempts, events, openingCards] = await Promise.all([
    db.puzzleAttempts.toArray(),
    db.xp.where('day').equals(today).toArray(),
    db.cards.where('kind').equals('opening').toArray(),
  ])
  const sum = daySummary(attempts, events, openingCards, start.getTime())
  const line = summaryLine(sum)
  celebrate({
    title: t('¡Plan de hoy terminado!'),
    subtitle: line ? `${line}. ${t('Mañana, uno nuevo.')}` : t('Mañana, uno nuevo.'),
    icon: 'trophy',
    details: [
      { label: t('Tareas'), value: `${t('{done} de {total}', { done: today_.plan.tasks.filter((x) => x.kind !== 'analyze').length, total: today_.plan.tasks.filter((x) => x.kind !== 'analyze').length })} ✓` },
      ...(sum.rating ? [{ label: t('Rating de puzzles'), value: sum.rating > 0 ? `+${sum.rating}` : String(sum.rating) }] : []),
      ...(sum.mistakes ? [{ label: t('Errores corregidos'), value: String(sum.mistakes) }] : []),
      ...(sum.lines ? [{ label: t('Líneas nuevas'), value: String(sum.lines) }] : []),
    ],
  })
}

/** MEJ-007: «Hoy: +14 de rating, 3 errores corregidos, 1 línea nueva» (solo lo que haya). */
export function summaryLine(s: DaySummary): string {
  const parts = [
    s.rating ? t('{n} de rating', { n: s.rating > 0 ? `+${s.rating}` : s.rating }) : '',
    s.mistakes ? (s.mistakes === 1 ? t('1 error corregido') : t('{n} errores corregidos', { n: s.mistakes })) : '',
    s.lines ? (s.lines === 1 ? t('1 línea nueva') : t('{n} líneas nuevas', { n: s.lines })) : '',
    s.lessons ? (s.lessons === 1 ? t('1 lección') : t('{n} lecciones', { n: s.lessons })) : '',
    !s.rating && s.puzzles ? (s.puzzles === 1 ? t('1 puzzle') : t('{n} puzzles', { n: s.puzzles })) : '',
  ].filter(Boolean)
  return parts.length ? t('Hoy: {list}', { list: parts.slice(0, 3).join(', ') }) : ''
}

const SOURCE_WHY: Record<LevelSource, string> = {
  elegido: '',
  partidas: t('tus partidas'),
  test: t('tu prueba de nivel'),
  puzzles: t('tus puzzles'),
}

let levelCheck: Promise<void> = Promise.resolve()

/** Avisa cuando el nivel del curso cambia solo (no si lo eliges tú) (M-01). */
function noticeLevelChange(level: (typeof LEVELS)[number], source: LevelSource): Promise<void> {
  levelCheck = levelCheck.then(async () => {
    const last = await getSetting<number | null>(LEVEL_KEY, null)
    if (last === level.id) return
    await setSetting(LEVEL_KEY, level.id)
    if (last === null || source === 'elegido') return
    const up = level.id > last
    celebrate({
      title: up ? t('¡Subes a {name}!', { name: level.name }) : t('Tu curso pasa a {name}', { name: level.name }),
      subtitle: up
        ? t('Según {source}, juegas mejor: cambiamos tus lecciones.', { source: SOURCE_WHY[source] })
        : t('Según {source}, este nivel te irá mejor: cambiamos tus lecciones.', { source: SOURCE_WHY[source] }),
      icon: up ? 'star' : 'target',
      details: [
        { label: t('Antes'), value: t('Nivel {id}: {name}', { id: last, name: LEVELS.find((l) => l.id === last)?.name ?? '' }) },
        { label: t('Ahora'), value: t('Nivel {id}: {name}', { id: level.id, name: level.name }) },
      ],
      unlocks: [t('Puedes fijar el nivel a mano en «Ajustar plan».')],
    })
  })
  return levelCheck
}
