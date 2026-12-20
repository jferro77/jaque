import { LESSONS, loadLesson, type LessonMeta } from '../../content/lessons'
import { db } from '../../lib/db'

/** MEJ-012: lección empezada y sin terminar, con el paso en que te quedaste (1 = primero). */
export interface Resume {
  lesson: LessonMeta
  step: number
  total: number
}

const byId = new Map(LESSONS.map((l) => [l.id, l]))

/** Progreso a medias de una lección concreta, o null. */
export async function resumeOf(lessonId: string): Promise<Resume | null> {
  const p = await db.lessons.get(lessonId)
  const meta = byId.get(lessonId)
  if (!p || p.completedAt || p.step <= 0 || !meta) return null
  const full = await loadLesson(lessonId)
  if (!full || p.step >= full.steps.length) return null
  return { lesson: meta, step: p.step + 1, total: full.steps.length }
}

/** La última lección que dejaste a medias, o null. */
export async function lastResume(): Promise<Resume | null> {
  const open = (await db.lessons.toArray()).filter((p) => !p.completedAt && p.step > 0 && byId.has(p.lessonId)).sort((a, b) => b.updatedAt - a.updatedAt)
  return open.length ? resumeOf(open[0].lessonId) : null
}
