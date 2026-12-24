/**
 * Ejemplos de la guía de las 12 clases (`features/review/ClassGuide.tsx`): uno por clase, sacado de los de
 * `docs/criterios-analisis.md` (`review.gold.json`) que la app ya clasifica como dice el criterio. La pantalla los pasa por
 * `buildReview`, así que enseña la clase que da la app; `classGuide.test.ts` comprueba que es la que toca.
 *
 * Uso (tras `build-gold.ts`): node scripts/build-class-guide.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { buildReview, CLASS_ORDER, type MoveClass, type ReviewInput } from '../src/lib/review.ts'

interface Gold extends Omit<ReviewInput, 'gameId'> {
  kind: string
  name: string
  expected: MoveClass
  pending?: unknown
}
const gold: Gold[] = JSON.parse(readFileSync('src/lib/review.gold.json', 'utf8'))
const out = CLASS_ORDER.map((cls) => {
  // El ejemplo claro de la clase o, si está pendiente, otro que sí salga.
  const all = gold.filter((g) => g.expected === cls && !g.pending)
  const g = all.find((x) => x.kind === 'Claro') ?? all[0]
  if (!g) throw new Error(`Sin ejemplo para «${cls}»`)
  const { startFen, moves, evals, bookPlies, whiteRating, blackRating } = g
  const got = buildReview({ gameId: 'guia', startFen, moves, evals, bookPlies, whiteRating, blackRating }).moves.at(-1)!.cls
  if (got !== cls) throw new Error(`${g.name}: sale «${got}» y se espera «${cls}»`)
  console.log(cls, g.kind, g.name)
  return { cls, startFen, moves, evals, bookPlies, whiteRating, blackRating }
})
writeFileSync('src/lib/classGuide.json', `[\n${out.map((c) => JSON.stringify(c)).join(',\n')}\n]\n`)
