import { percent } from './format.ts'
import { outcomeOf } from './highlights.ts'
import { PHASE_NAMES, type GameReview, type MoveReview, type Phase } from './review.ts'
import type { ImportedGame } from './types.ts'

/**
 * Resumen «de entrenador» de una partida analizada: un titular, dos o tres frases sobre cómo jugaste
 * por fases y los tres momentos que más importan (tu mejor jugada, tu peor jugada y el giro de la partida).
 */

export type MomentKind = 'best' | 'worst' | 'turn'

export interface Moment {
  kind: MomentKind
  /** Índice en review.moves (media jugada). */
  ply: number
  title: string
  text: string
}

export interface GameSummary {
  headline: string
  tone: 'great' | 'good' | 'mixed' | 'bad'
  sentences: string[]
  moments: Moment[]
}


/** Lo que perdió la jugada (probabilidad de ganar del que mueve, 0–1). */
const loss = (m: MoveReview) => Math.max(0, m.wpBefore - m.wpAfter)

export function summarizeGame(game: ImportedGame, review: GameReview, toSpanish: (san: string) => string = (s) => s): GameSummary {
  const me = game.userColor === 'white' ? 'w' : 'b'
  const mine = review.moves.filter((m) => m.color === me)
  const acc = game.userColor === 'white' ? review.white.accuracy : review.black.accuracy
  const outcome = outcomeOf(game)
  const name = (m: MoveReview) => `${Math.floor(m.ply / 2) + 1}${m.color === 'w' ? '.' : '…'} ${toSpanish(m.san)}`

  const tone: GameSummary['tone'] = acc >= 88 ? 'great' : acc >= 78 ? 'good' : acc >= 65 ? 'mixed' : 'bad'
  const base = { great: '¡Partidaza!', good: 'Buena partida', mixed: 'Partida irregular', bad: 'Partida complicada' }[tone]
  const result = { win: 'y victoria', draw: 'y tablas', loss: 'aunque se perdió', unknown: '' }[outcome]
  const headline = tone === 'bad' && outcome === 'win' ? 'Victoria con apuros' : `${base} ${result}`.trim()

  // Precisión por fase (solo fases con al menos 3 jugadas tuyas).
  const phases = (['opening', 'middlegame', 'endgame'] as Phase[])
    .map((p) => {
      const ms = mine.filter((m) => m.phase === p && m.cls !== 'book')
      return { p, n: ms.length, acc: ms.length ? ms.reduce((a, m) => a + m.accuracy, 0) / ms.length : 0 }
    })
    .filter((x) => x.n >= 3)
  const sentences: string[] = [`Jugaste con un ${percent(acc)} de precisión.`]
  if (phases.length >= 2) {
    const sorted = [...phases].sort((a, b) => b.acc - a.acc)
    const top = sorted[0]
    const low = sorted[sorted.length - 1]
    if (top.acc - low.acc >= 8) {
      sentences.push(`Lo mejor, ${PHASE_NAMES[top.p].toLowerCase()} (${Math.round(top.acc)} %); lo que más te costó, ${PHASE_NAMES[low.p].toLowerCase()} (${Math.round(low.acc)} %).`)
    } else sentences.push('Jugaste parejo en todas las fases.')
  }
  const errors = mine.filter((m) => m.cls === 'blunder' || m.cls === 'miss').length
  if (errors === 0)
    sentences.push(outcome === 'win' ? 'Sin errores graves: así se gana.' : outcome === 'loss' ? 'Sin errores graves: perdiste por detalles, no por un fallo.' : 'Sin errores graves.')
  else sentences.push(`${errors} ${errors === 1 ? 'error grave u oportunidad perdida' : 'errores graves u oportunidades perdidas'}: entrénalos con «Reintentar errores».`)

  const moments: Moment[] = []
  const used = new Set<number>()
  const add = (m: MoveReview | undefined, kind: MomentKind, title: string, text: string) => {
    if (!m || used.has(m.ply)) return
    used.add(m.ply)
    moments.push({ kind, ply: m.ply, title, text })
  }

  // Tu mejor jugada: brillante o gran jugada; si no, la mejor jugada más «única» (mayor diferencia con la segunda).
  const star =
    mine.find((m) => m.cls === 'brilliant') ??
    mine.find((m) => m.cls === 'great') ??
    [...mine].filter((m) => m.cls === 'best' && (m.gap ?? 0) > 0.1).sort((a, b) => (b.gap ?? 0) - (a.gap ?? 0))[0]
  if (star) add(star, 'best', 'Tu mejor jugada', `${name(star)}: ${star.cls === 'brilliant' ? 'brillante' : star.cls === 'great' ? 'gran jugada' : 'la única buena'}.`)

  // Tu peor jugada: la que más probabilidad de ganar te costó (si de verdad costó algo).
  const worst = [...mine].sort((a, b) => loss(b) - loss(a))[0]
  if (worst && loss(worst) >= 0.1) add(worst, 'worst', 'Tu momento difícil', `${name(worst)} te costó un ${Math.round(loss(worst) * 100)} % de opciones de ganar.`)

  // El giro: el mayor cambio de la evaluación en toda la partida (de cualquiera de los dos).
  let turn: MoveReview | undefined
  let swing = 0
  review.moves.forEach((m, i) => {
    const before = i === 0 ? 0.5 : review.moves[i - 1].wpWhite
    const d = Math.abs(m.wpWhite - before)
    if (d > swing) {
      swing = d
      turn = m
    }
  })
  if (turn && swing >= 0.15) {
    const theirs = turn.color !== me
    add(turn, 'turn', 'El giro de la partida', theirs ? `Tu rival falló con ${name(turn)}. ¿Lo aprovechaste?` : `Con ${name(turn)} cambió la partida.`)
  }

  return { headline, tone, sentences, moments: moments.sort((a, b) => a.ply - b.ply) }
}
