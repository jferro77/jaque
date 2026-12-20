import curriculum from '../../content/curriculum.json'
import { db, getSetting, setSetting } from '../../lib/db'
import { themeMastery } from '../../lib/learning'
import {
  pickWeeklyTheme,
  seasonId,
  weekKey,
  weekStart,
  weeklyComplete,
  weeklyLesson,
  weeklyMissions,
  weeklyPractice,
  type Mission,
  type WeeklyState,
} from '../../lib/weekly'
import { awardSeason } from '../gamification/store'
import { PRACTICES } from '../lessons/practices'
import { available, type TodayPlan } from './todayPlan'

/** NEW-013: reto de la semana (va en ajustes: se sincroniza, así es el mismo en todos tus dispositivos). */
const KEY = 'weekChallenge'

export interface WeeklyView {
  state: WeeklyState
  missions: Mission[]
  complete: boolean
  /** Momento en que se consiguió la medalla (si ya está). */
  medalAt?: number
}

const lessonThemes = new Map(curriculum.map((c) => [c.id, c.themes]))
const toMs = (d: unknown) => (d === undefined || d === null ? undefined : new Date(d as string | number | Date).getTime())

let chain: Promise<unknown> = Promise.resolve()

/**
 * Reto de esta semana con su progreso. El tema se elige el primer día que se abre en la semana (determinista con tus
 * datos de ese momento) y se guarda; al completar las 4 misiones, medalla de temporada (una vez).
 */
export function loadWeekly(today: TodayPlan, now = new Date()): Promise<WeeklyView> {
  const run = chain.then(() => build(today, now))
  chain = run.catch(() => undefined)
  return run
}

async function build(today: TodayPlan, now: Date): Promise<WeeklyView> {
  const week = weekKey(now)
  const since = weekStart(now).getTime()
  const [saved, attempts, lessons, practiceCards, events, botGames] = await Promise.all([
    getSetting<WeeklyState | null>(KEY, null),
    db.puzzleAttempts.toArray(),
    db.lessons.toArray(),
    db.cards.bulkGet(PRACTICES.map((p) => p.id)),
    db.xp.where('day').aboveOrEqual(week).toArray(),
    db.games.where('source').equals('jaque').toArray(),
  ])
  let state = saved
  if (state?.week !== week) {
    const done = new Set(lessons.filter((l) => l.completedAt).map((l) => l.lessonId))
    const pick = pickWeeklyTheme({ week, weaknesses: today.weaknesses, learning: themeMastery(attempts).learning, prev: state?.theme })
    const lesson = weeklyLesson(pick.theme, today.level.id, curriculum, available, done)
    const practice = weeklyPractice(
      pick.theme,
      today.level.id,
      PRACTICES.map((p, i) => ({ id: p.id, level: p.lesson.level, pillar: p.lesson.pillar, passed: !!practiceCards[i] })),
    )
    // Sin práctica a tu alcance y con ventajas pendientes, la misión es «Remata tu ventaja».
    const usePractice = practice && !(today.convertDue > 0 && practiceCards.every(Boolean))
    state = {
      week,
      theme: pick.theme,
      why: pick.why,
      ...(lesson && { lessonId: lesson.id }),
      ...(usePractice && { practiceId: practice.id }),
      ...(saved?.theme && { prev: saved.theme }),
    }
    await setSetting(KEY, state)
  }
  const missions = weeklyMissions(state, {
    since,
    lessons,
    lessonThemes,
    attempts,
    practiceReviews: practiceCards.flatMap((c) => (c ? [toMs(c.card.last_review) ?? 0] : [])),
    events,
    botGames: botGames.map((g) => g.playedAt),
    convertDue: today.convertDue > 0,
  })
  const complete = weeklyComplete(missions)
  const id = seasonId(state.week, state.theme)
  if (complete) await awardSeason(id).catch(() => false)
  const medal = complete ? await db.achievements.get(id) : undefined
  return { state, missions, complete, medalAt: medal?.at }
}
