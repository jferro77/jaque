import { createEmptyCard, fsrs, Rating, type Card, type Grade } from 'ts-fsrs'

export { Rating }
export type { Card, Grade }

/** Tarjeta de repaso guardada en IndexedDB. */
export interface SrsCard {
  /** `puzzle:<id>`, `opening:<lineId>#<ply>`, `mistake:<gameId>#<ply>`, `lesson:<lessonId>#<paso>` o `convert:<gameId>#<ply>` (NEW-003) */
  id: string
  kind: 'puzzle' | 'opening' | 'mistake' | 'lesson' | 'convert'
  /** Referencia al contenido (id de puzzle, de línea o de lección). */
  ref: string
  card: Card
  /** Copia de card.due en ms para indexar. */
  due: number
}

const scheduler = fsrs({ enable_fuzz: false, request_retention: 0.9 })

export function newSrsCard(kind: SrsCard['kind'], id: string, ref: string, now = new Date()): SrsCard {
  const card = createEmptyCard(now)
  return { id, kind, ref, card, due: card.due.getTime() }
}

export function reviewCard(c: SrsCard, grade: Grade, now = new Date()): SrsCard {
  const { card } = scheduler.next(c.card, now, grade)
  return { ...c, card, due: card.due.getTime() }
}

export function isDue(c: SrsCard, now = new Date()): boolean {
  return c.due <= now.getTime()
}

/**
 * Nota FSRS a partir del resultado de un ejercicio.
 * Fallo → Again; acierto con ayuda → Hard; acierto lento → Good; rápido → Easy.
 */
export function gradeFromResult(r: { correct: boolean; hinted?: boolean; ms?: number }): Grade {
  if (!r.correct) return Rating.Again
  if (r.hinted) return Rating.Hard
  if (r.ms !== undefined && r.ms < 8000) return Rating.Easy
  return Rating.Good
}

/** Dexie guarda Date sin problema, pero al venir de JSON (sync/export) llegan como string. */
export function reviveCard(c: SrsCard): SrsCard {
  const card = { ...c.card } as Card
  card.due = new Date(card.due)
  if (card.last_review) card.last_review = new Date(card.last_review)
  return { ...c, card }
}

/** Tarjeta de un ejercicio `guess` de lección (M-05). */
export const lessonCardId = (lessonId: string, step: number) => `lesson:${lessonId}#${step}`
export function parseLessonCardId(id: string): { lessonId: string; step: number } | null {
  const m = /^lesson:(.+)#(\d+)$/.exec(id)
  return m ? { lessonId: m[1], step: Number(m[2]) } : null
}
