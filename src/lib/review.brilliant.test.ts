import { describe, expect, it } from 'vitest'
import bank from './review.brilliant.json'
import { buildReview, expectedPoints, type EngineLine, type ReviewInput } from './review'

/**
 * Sacrificios reales (Chess.com y partidas famosas) y falsos (ya ganado, clavadas, canjes, desperados, piezas regaladas) con evaluaciones de
 * Stockfish guardadas. Los casos están en `scripts/fixtures/brilliant-bank.json` y los pasa `scripts/build-brilliant-bank.ts`.
 */
interface Case extends Omit<ReviewInput, 'gameId'> {
  kind: string
  name: string
  pending?: boolean
  /** La jugada del rival que acepta el sacrificio, evaluada desde el rival. */
  accept?: EngineLine
}
const cases = bank as Case[]

describe('banco de Brillantes', () => {
  for (const { kind, name, pending, accept, ...input } of cases) {
    const cls = () => buildReview({ gameId: 'banco', ...input }).moves.at(-1)?.cls
    if (kind === 'real') {
      it(`${name} es Brillante`, () => expect(cls()).toBe('brilliant'))
      it(`${name}: aceptar el sacrificio no le conviene al rival`, () => {
        expect(accept).toBeDefined()
        // No le deja mejor que su mejor respuesta (salvo el ruido del motor), ni por delante.
        expect(expectedPoints(accept!)).toBeLessThanOrEqual(expectedPoints(input.evals.at(-1)!.lines[0]) + 0.02)
        expect(expectedPoints(accept!)).toBeLessThanOrEqual(0.5)
      })
    } else (pending ? it.fails : it)(`${name} no es Brillante (${kind})`, () => expect(cls()).not.toBe('brilliant'))
    // Ir ganando de sobra no convierte en brillante dejarse una pieza, tenga el rating que tenga.
    if (kind === 'pieza regalada')
      it.each([600, 1200, 1900, 2400])(`${name}: tampoco con %i de rating`, (r) =>
        expect(buildReview({ gameId: 'banco', ...input, whiteRating: r, blackRating: r }).moves.at(-1)?.cls).not.toBe('brilliant'))
  }
})
