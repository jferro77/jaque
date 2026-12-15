import { db, getProfile } from '../../lib/db'
import { isProvisional } from '../../lib/glicko'
import { levelPath, type PathProgress } from '../../lib/levelPath'
import { LESSONS } from '../../content/lessons'
import { PRACTICES } from '../lessons/practices'
import { currentLevel } from '../plan/level'

/** Datos de la ruta del nivel del curso, leídos de este dispositivo. */
export async function loadLevelPath(): Promise<PathProgress> {
  const [{ level }, lessons, cards, profile, reviews, repLines, openingCards] = await Promise.all([
    currentLevel(),
    db.lessons.toArray(),
    db.cards.bulkGet(PRACTICES.map((p) => p.id)),
    getProfile(),
    db.reviews.count(),
    db.repertoire.toArray(),
    db.cards.where('kind').equals('opening').toArray(),
  ])
  const done = new Set(lessons.filter((l) => l.completedAt).map((l) => l.lessonId))
  const ofLevel = LESSONS.filter((l) => l.level === level.id)
  const practices = PRACTICES.filter((p) => p.lesson.level === level.id)
  const passed = new Set(cards.flatMap((c) => (c ? [c.id] : [])))
  const learned = new Set(openingCards.map((c) => c.ref))
  return levelPath({
    level: level.id,
    lessons: { done: ofLevel.filter((l) => done.has(l.id)).length, total: ofLevel.length },
    practices: { done: practices.filter((p) => passed.has(p.id)).length, total: practices.length },
    puzzle: { rating: profile.puzzle.rating, provisional: isProvisional(profile.puzzle) },
    gamesAnalyzed: reviews,
    repertoire: { learned: repLines.filter((l) => learned.has(l.id)).length, total: repLines.length },
  })
}
