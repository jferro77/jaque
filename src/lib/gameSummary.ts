import { percent } from './format.ts'
import { outcomeOf } from './highlights.ts'
import { rankMoments } from './keyMoments.ts'
import { gameAccuracy, moveAccuracies, PHASE_NAMES, type GameReview, type MoveReview, type Phase } from './review.ts'
import { moveNumber } from './chess.ts'
import type { ImportedGame } from './types.ts'
import { t } from '../i18n/index.ts'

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
  const name = (m: MoveReview) => `${moveNumber(m.fenBefore)}${m.color === 'w' ? '.' : '…'} ${toSpanish(m.san)}`

  const tone: GameSummary['tone'] = acc >= 85 ? 'great' : acc >= 74 ? 'good' : acc >= 64 ? 'mixed' : 'bad'
  const base = { great: t('¡Partidaza!'), good: t('Buena partida'), mixed: t('Partida irregular'), bad: t('Partida complicada') }[tone]
  const result = { win: t('y victoria'), draw: t('y tablas'), loss: t('aunque se perdió'), unknown: '' }[outcome]
  const headline = tone === 'bad' && outcome === 'win' ? t('Victoria con apuros') : `${base} ${result}`.trim()

  // Precisión por fase (solo fases con al menos 3 jugadas tuyas).
  const accs = moveAccuracies(review)
  const phases = (['opening', 'middlegame', 'endgame'] as Phase[])
    .map((p) => {
      const ms = mine.filter((m) => m.phase === p && m.cls !== 'book')
      return { p, n: ms.length, acc: gameAccuracy(ms.map((m) => accs[m.ply])) }
    })
    .filter((x) => x.n >= 3)
  const sentences: string[] = [t('Jugaste con un {pct} de precisión.', { pct: percent(acc) })]
  if (phases.length >= 2) {
    const sorted = [...phases].sort((a, b) => b.acc - a.acc)
    const top = sorted[0]
    const low = sorted[sorted.length - 1]
    if (top.acc - low.acc >= 16) {
      sentences.push(
        t('Lo mejor, {top} ({topPct} %); lo que más te costó, {low} ({lowPct} %).', {
          top: PHASE_NAMES[top.p].toLowerCase(),
          topPct: Math.round(top.acc),
          low: PHASE_NAMES[low.p].toLowerCase(),
          lowPct: Math.round(low.acc),
        }),
      )
    } else sentences.push(t('Jugaste parejo en todas las fases.'))
  }
  const errors = mine.filter((m) => m.cls === 'blunder' || m.cls === 'miss').length
  if (errors === 0)
    sentences.push(outcome === 'win' ? t('Sin errores graves: así se gana.') : outcome === 'loss' ? t('Sin errores graves: perdiste por detalles, no por un fallo.') : t('Sin errores graves.'))
  else
    sentences.push(
      errors === 1
        ? t('1 error grave u oportunidad perdida: entrénalos con «Reintentar errores».')
        : t('{n} errores graves u oportunidades perdidas: entrénalos con «Reintentar errores».', { n: errors }),
    )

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
  if (star) add(star, 'best', t('Tu mejor jugada'), `${name(star)}: ${star.cls === 'brilliant' ? t('brillante') : star.cls === 'great' ? t('gran jugada') : t('la única buena')}.`)

  // Tu peor jugada: la que más probabilidad de ganar te costó (si de verdad costó algo).
  const worst = [...mine].sort((a, b) => loss(b) - loss(a))[0]
  if (worst && loss(worst) >= 0.1)
    add(worst, 'worst', t('Tu momento difícil'), t('{move} te costó un {pct} % de opciones de ganar.', { move: name(worst), pct: Math.round(loss(worst) * 100) }))

  // El giro: el momento que más decidió la partida (de cualquiera de los dos), si fue un fallo de quien movía.
  const giro = rankMoments(review.moves).find((x) => (review.moves[x.ply].color === 'w' ? x.from - x.to : x.to - x.from) >= 0.15)
  const turn = giro && review.moves[giro.ply]
  if (turn) {
    const theirs = turn.color !== me
    add(turn, 'turn', t('El giro de la partida'), theirs ? t('Tu rival falló con {move}. ¿Lo aprovechaste?', { move: name(turn) }) : t('Con {move} cambió la partida.', { move: name(turn) }))
  }

  return { headline, tone, sentences, moments: moments.sort((a, b) => a.ply - b.ply) }
}
