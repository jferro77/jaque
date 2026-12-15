import { useEffect, useState } from 'react'
import { db } from '../../lib/db'
import { lessonCardId } from '../../lib/srs'
import { LESSONS, type LessonMeta, type PracticeMeta } from '../../content/lessons'

export interface PracticeItem {
  lesson: LessonMeta
  practice: PracticeMeta
  /** `lesson:<id>#<paso>`: la misma tarjeta FSRS que el repaso de lecciones. */
  id: string
}

/** Todas las prácticas jugables del curso (NEW-002), por nivel y orden de lección. */
export const PRACTICES: PracticeItem[] = LESSONS.flatMap((lesson) =>
  (lesson.practices ?? []).map((practice) => ({ lesson, practice, id: lessonCardId(lesson.id, practice.step) })),
)

/** Estado de cada práctica: superada (tiene tarjeta) y si toca repasarla hoy. */
export function usePracticeStatus() {
  const [state, setState] = useState<{ cards: Map<string, number> | null; now: number }>({ cards: null, now: 0 })
  useEffect(() => {
    const ids = PRACTICES.map((p) => p.id)
    const done = (cards: Map<string, number>) => setState({ cards, now: Date.now() })
    db.cards.bulkGet(ids).then(
      (cs) => done(new Map(cs.flatMap((c) => (c ? [[c.id, c.due] as [string, number]] : [])))),
      () => done(new Map()),
    )
  }, [])
  return state
}
