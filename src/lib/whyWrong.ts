import { Chess } from 'chess.js'
import { playUci, uciLineToSan } from './chess.ts'
import { localSan } from './openings.ts'
import { hangingValue, lineMotifs, materialLoss, numberedLine, PIECE_NAME, THE_PIECE, type EngineLine } from './review.ts'
import { t } from '../i18n/index.ts'

/**
 * «Por qué falla tu jugada» (A-03): la respuesta del rival que la refuta y la idea de la jugada buena.
 * Puro: recibe la línea del motor ya calculada (o nada, y entonces solo mira lo evidente sin motor:
 * mate en una o una pieza que se queda sin defensa). Lo usan puzzles, prueba de nivel y lecciones.
 */

export interface WrongInput {
  /** Posición antes de la jugada del alumno. */
  fen: string
  /** Jugada del alumno (UCI). */
  wrong: string
  /** Mejor línea del rival tras la jugada del alumno (puntuación desde el rival), si hay motor. */
  reply?: EngineLine
  /** Línea correcta desde `fen` (UCI, empezando por la jugada buena), para explicar su idea. */
  correct?: string[]
}

export interface WrongExplanation {
  /** Qué falla: «Tras Cxe5, el rival juega …Dxe5 y te gana el caballo». Vacío si no hay nada claro. */
  refutation: string
  /** Idea de la buena: «La buena, Ag5+, ataca dos piezas a la vez». Vacío si no hay `correct`. */
  idea: string
}


/** Mate en una para el bando que mueve en `chess`, si lo hay. */
function mateInOne(chess: Chess): string | null {
  for (const m of chess.moves({ verbose: true })) {
    const c = new Chess(chess.fen())
    c.move(m)
    if (c.isCheckmate()) return m.lan
  }
  return null
}

export function explainWrong({ fen, wrong, reply, correct }: WrongInput): WrongExplanation {
  const after = new Chess(fen)
  const played = playUci(after, wrong)
  if (!played) return { refutation: '', idea: '' }
  const mine = new Chess(fen).turn()
  const yourMove = localSan(played.san)
  const afterFen = after.fen()
  let refutation = ''

  if (after.isStalemate()) refutation = t('Con {move} el rival queda ahogado: es tablas.', { move: yourMove })
  else if (reply?.pv.length) {
    const motifs = lineMotifs(afterFen, reply.pv, reply)
    const first = numberedLine(afterFen, reply.pv, 1)
    if (motifs.mateIn) {
      const line = numberedLine(afterFen, reply.pv, Math.min(5, motifs.mateIn * 2 - 1))
      refutation =
        motifs.mateIn > 1
          ? t('Tras {move}, el rival da mate en {n}: {line}.', { move: yourMove, n: motifs.mateIn, line })
          : t('Tras {move}, el rival da mate: {line}.', { move: yourMove, line })
    } else if (motifs.themes.includes('hangingPiece') && motifs.first?.captured) {
      const p = motifs.first.captured
      const params = { move: yourMove, piece: PIECE_NAME[p], sq: motifs.first.to, reply: first }
      refutation =
        p === 'q' || p === 'r'
          ? t('Tras {move}, tu {piece} de {sq} se queda sin defensa: {reply} la captura.', params)
          : t('Tras {move}, tu {piece} de {sq} se queda sin defensa: {reply} lo captura.', params)
    } else if (motifs.themes.includes('fork')) {
      refutation = t('Tras {move}, el rival juega {reply} y ataca dos piezas a la vez.', { move: yourMove, reply: first })
    } else {
      const lost = materialLoss(fen, after, reply.pv)
      if (lost) refutation = t('Tras {move} pierdes {what}: {line}.', { move: yourMove, what: lost, line: numberedLine(afterFen, reply.pv, 3) })
      else if (reply.mate === undefined && (reply.cp ?? 0) >= 150)
        refutation = t('Tras {move}, el rival queda mejor: {line}.', { move: yourMove, line: numberedLine(afterFen, reply.pv, 3) })
    }
  } else {
    // Sin motor: solo lo que se ve sin calcular.
    const mate = mateInOne(after)
    if (mate) refutation = t('Tras {move}, el rival da mate: {line}.', { move: yourMove, line: numberedLine(afterFen, [mate], 1) })
    else {
      const h = hangingValue(after, mine)
      const piece = h.square ? after.get(h.square) : undefined
      if (h.value >= 2 && piece && piece.type !== 'p')
        refutation = t('Tras {move}, tu {piece} de {sq} se queda sin defensa.', { move: yourMove, piece: PIECE_NAME[piece.type], sq: h.square! })
    }
  }
  if (!refutation && correct?.length) refutation = t('{move} no pierde nada, pero deja escapar lo que había en la posición.', { move: yourMove })
  return { refutation, idea: correct?.length ? correctIdea(fen, correct) : '' }
}

/** Idea de la línea buena, en una frase. */
export function correctIdea(fen: string, line: string[]): string {
  let san: string
  try {
    san = localSan(uciLineToSan(fen, [line[0]])[0])
  } catch {
    return ''
  }
  // ¿Acaba en mate la línea entera?
  const c = new Chess(fen)
  let ok = true
  for (const u of line) if (!playUci(c, u)) ok = false
  const userPlies = Math.ceil(line.length / 2)
  if (ok && c.isCheckmate())
    return userPlies > 1 ? t('La buena era {move}: da mate en {n}.', { move: san, n: userPlies }) : t('La buena era {move}: da mate.', { move: san })
  const m = lineMotifs(fen, line)
  if (m.themes.includes('promotion')) return t('La buena era {move}: el peón llega a coronar.', { move: san })
  if (m.themes.includes('fork')) return t('La buena era {move}: ataca dos piezas a la vez.', { move: san })
  if (m.themes.includes('hangingPiece') && m.first?.captured)
    return t('La buena era {move}: captura {piece}, que estaba sin defensa.', { move: san, piece: THE_PIECE[m.first.captured] })
  if (m.gain >= 2)
    return m.gain >= 3 ? t('La buena era {move}: gana material (una pieza o más).', { move: san }) : t('La buena era {move}: gana material.', { move: san })
  if (m.first && new Chess(fen).isCheck() === false && m.first.san.includes('+'))
    return t('La buena era {move}: con jaque, el rival no tiene tiempo para nada más.', { move: san })
  return t('La buena era {move}.', { move: san })
}
