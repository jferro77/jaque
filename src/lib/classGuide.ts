import data from './classGuide.json'
import { buildReview, type MoveClass, type MoveReview, type ReviewInput } from './review.ts'

/** Un ejemplo de la guía de clases, ya revisado por la app: la jugada y la anterior (por si el motivo es un regalo). */
export interface GuideExample {
  cls: MoveClass
  move: MoveReview
  prev?: MoveReview
}

/** El ejemplo de una clase (`scripts/build-class-guide.ts`), clasificado al momento con las reglas de la app. */
export function guideExample(cls: MoveClass): GuideExample {
  const { cls: _, ...input } = (data as (Omit<ReviewInput, 'gameId'> & { cls: MoveClass })[]).find((x) => x.cls === cls)!
  const { moves } = buildReview({ gameId: 'guia', ...input })
  return { cls, move: moves[moves.length - 1], prev: moves[moves.length - 2] }
}
