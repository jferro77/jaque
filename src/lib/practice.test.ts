import { describe, expect, it } from 'vitest'
import { Chess } from './chessjs.ts'
import { canStillMate, criticalPly, decisive, judgePractice, userMoves, type PracticeState } from './practice'

/** Estado de práctica tras jugar `sans` desde `fen`. */
function state(fen: string, sans: string[], extra: Partial<PracticeState> = {}): PracticeState {
  const c = new Chess(fen)
  const fens = [fen]
  for (const s of sans) {
    c.move(s)
    fens.push(c.fen())
  }
  return { goal: 'mate', side: 'white', fens, sans, evals: {}, ...extra }
}

describe('practice', () => {
  it('mate a favor: superada', () => {
    const s = state('k7/8/2K5/8/8/8/8/1Q6 w - - 0 1', ['Qb7#'])
    expect(judgePractice(s)).toEqual({ ok: true, reason: 'mate' })
  })

  it('ahogado: fallo con objetivo de mate, superada con objetivo de tablas', () => {
    const s = state('k7/8/2K5/8/8/8/8/1Q6 w - - 0 1', ['Qb6'])
    expect(judgePractice(s)).toEqual({ ok: false, reason: 'stalemate' })
    expect(judgePractice({ ...s, goal: 'draw', side: 'black' })).toEqual({ ok: true, reason: 'drawn' })
  })

  it('se acaban las jugadas', () => {
    const s = state('k7/8/2K5/8/8/8/8/1Q6 w - - 0 1', ['Qb2'], { maxMoves: 1 })
    expect(judgePractice(s)).toEqual({ ok: false, reason: 'moves' })
    expect(judgePractice({ ...s, maxMoves: 2 })).toBeNull()
  })

  it('coronar: vale si la pieza nueva no se pierde', () => {
    const safe = state('8/P7/8/8/8/8/8/K5k1 w - - 0 1', ['a8=Q'], { goal: 'promote' })
    expect(judgePractice(safe)).toEqual({ ok: true, reason: 'promoted' })
    const hangs = state('1k6/P7/8/8/8/8/8/K7 w - - 0 1', ['a8=Q+'], { goal: 'promote' })
    expect(judgePractice(hangs)).toEqual({ ok: false, reason: 'promoHangs' })
  })

  it('ganar: rey solo contra dama o torre', () => {
    expect(decisive('8/8/8/4k3/8/8/8/R3K3 w - - 0 1', 'white')).toBe(true)
    expect(decisive('8/8/8/4k3/4p3/8/8/R3K3 w - - 0 1', 'white')).toBe(false)
    const s = state('8/8/8/8/8/2k5/2p5/2KQ4 w - - 0 1', ['Qxc2+'], { goal: 'win' })
    expect(judgePractice(s)).toEqual({ ok: true, reason: 'decisive' })
  })

  it('material: sin piezas para dar mate ya no se gana', () => {
    expect(canStillMate('8/8/8/4k3/8/8/8/4KB2 w - - 0 1', 'white')).toBe(false)
    expect(canStillMate('8/8/8/4k3/8/8/8/3BKB2 w - - 0 1', 'white')).toBe(true)
  })

  it('la evaluación del motor tras tu jugada decide si se escapó la victoria', () => {
    const s = state('8/8/8/3k4/8/8/3PK3/8 w - - 0 1', ['Ke3'], { goal: 'promote', evals: { 1: 0 } })
    expect(judgePractice(s)).toEqual({ ok: false, reason: 'lostWin' })
    expect(judgePractice({ ...s, evals: { 1: -900 } })).toBeNull()
  })

  it('ganar con umbral (NEW-003): una ventaja decisiva tras tu jugada ya cuenta', () => {
    const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
    const s = state(start, ['e4'], { goal: 'win', evals: { 1: -1200 } })
    expect(judgePractice(s)).toBeNull()
    expect(judgePractice({ ...s, winAt: 1000 })).toEqual({ ok: true, reason: 'decisive' })
    expect(judgePractice({ ...s, winAt: 1000, evals: { 1: -600 } })).toBeNull()
    expect(judgePractice({ ...s, winAt: 1000, evals: { 1: -150 } })).toEqual({ ok: false, reason: 'lostWin' })
  })

  it('tablas: aguantar las jugadas pedidas o eliminar el material del rival', () => {
    const s = state('8/8/8/4k3/P7/8/8/7K b - - 0 1', ['Kd5', 'a5', 'Kc5', 'a6'], { goal: 'draw', side: 'black', maxMoves: 2, evals: { 1: 0, 3: 0 } })
    expect(userMoves(s)).toBe(2)
    expect(judgePractice(s)).toEqual({ ok: true, reason: 'held' })
    expect(judgePractice({ ...s, evals: { 1: 0, 3: 600 } })).toEqual({ ok: false, reason: 'lost' })
    const taken = state('8/8/8/8/8/k7/P7/7K b - - 0 1', ['Kxa2'], { goal: 'draw', side: 'black' })
    expect(judgePractice(taken)?.ok).toBe(true)
  })

  it('posición crítica: la primera jugada tras la que el objetivo deja de verse', () => {
    const s = state('8/8/8/3k4/8/8/3PK3/8 w - - 0 1', ['Kd3', 'Ke5', 'Ke3', 'Kd5'], { goal: 'promote', evals: { 1: -800, 3: 0 } })
    expect(criticalPly(s)).toBe(2)
    expect(criticalPly({ ...s, evals: { 1: -800, 3: -800 } })).toBeNull()
  })

  it('posición crítica con mate en un máximo de jugadas', () => {
    // Tras la 1.ª jugada, mate en 3 más: 1 + 3 > 3 → crítica la posición inicial.
    const s = state('k7/8/2K5/8/8/8/8/1Q6 w - - 0 1', ['Qb2', 'Ka7'], { maxMoves: 3, evals: { 1: -(100_000 - 3) } })
    expect(criticalPly(s)).toBe(0)
    expect(criticalPly({ ...s, maxMoves: 4 })).toBeNull()
  })
})
