import { Chess } from 'chess.js'
import { playUci, uciLineToSan } from './chess.ts'
import { sanToSpanish } from './openings.ts'
import { hangingValue, lineMotifs, materialLoss, numberedLine, PIECE_NAME, type EngineLine } from './review.ts'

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

const art = (t: string) => (t === 'q' || t === 'r' ? 'la' : 'el')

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
  const yourMove = sanToSpanish(played.san)
  const afterFen = after.fen()
  let refutation = ''

  if (after.isStalemate()) refutation = `Con ${yourMove} el rival queda ahogado: es tablas.`
  else if (reply?.pv.length) {
    const motifs = lineMotifs(afterFen, reply.pv, reply)
    const first = numberedLine(afterFen, reply.pv, 1)
    if (motifs.mateIn) {
      const line = numberedLine(afterFen, reply.pv, Math.min(5, motifs.mateIn * 2 - 1))
      refutation = `Tras ${yourMove}, el rival da mate${motifs.mateIn > 1 ? ` en ${motifs.mateIn}` : ''}: ${line}.`
    } else if (motifs.themes.includes('hangingPiece') && motifs.first?.captured) {
      const t = motifs.first.captured
      refutation = `Tras ${yourMove}, tu ${PIECE_NAME[t]} de ${motifs.first.to} se queda sin defensa: ${first} ${art(t) === 'la' ? 'la' : 'lo'} captura.`
    } else if (motifs.themes.includes('fork')) {
      refutation = `Tras ${yourMove}, el rival juega ${first} y ataca dos piezas a la vez.`
    } else {
      const lost = materialLoss(fen, after, reply.pv)
      if (lost) refutation = `Tras ${yourMove} pierdes ${lost}: ${numberedLine(afterFen, reply.pv, 3)}.`
      else if (reply.mate === undefined && (reply.cp ?? 0) >= 150)
        refutation = `Tras ${yourMove}, el rival queda mejor: ${numberedLine(afterFen, reply.pv, 3)}.`
    }
  } else {
    // Sin motor: solo lo que se ve sin calcular.
    const mate = mateInOne(after)
    if (mate) refutation = `Tras ${yourMove}, el rival da mate: ${numberedLine(afterFen, [mate], 1)}.`
    else {
      const h = hangingValue(after, mine)
      const piece = h.square ? after.get(h.square) : undefined
      if (h.value >= 2 && piece && piece.type !== 'p')
        refutation = `Tras ${yourMove}, tu ${PIECE_NAME[piece.type]} de ${h.square} se queda sin defensa.`
    }
  }
  if (!refutation && correct?.length) refutation = `${yourMove} no pierde nada, pero deja escapar lo que había en la posición.`
  return { refutation, idea: correct?.length ? correctIdea(fen, correct) : '' }
}

/** Idea de la línea buena, en una frase. */
export function correctIdea(fen: string, line: string[]): string {
  let san: string
  try {
    san = sanToSpanish(uciLineToSan(fen, [line[0]])[0])
  } catch {
    return ''
  }
  // ¿Acaba en mate la línea entera?
  const c = new Chess(fen)
  let ok = true
  for (const u of line) if (!playUci(c, u)) ok = false
  const userPlies = Math.ceil(line.length / 2)
  if (ok && c.isCheckmate()) return `La buena era ${san}: da mate${userPlies > 1 ? ` en ${userPlies}` : ''}.`
  const m = lineMotifs(fen, line)
  if (m.themes.includes('promotion')) return `La buena era ${san}: el peón llega a coronar.`
  if (m.themes.includes('fork')) return `La buena era ${san}: ataca dos piezas a la vez.`
  if (m.themes.includes('hangingPiece') && m.first?.captured) return `La buena era ${san}: captura ${art(m.first.captured)} ${PIECE_NAME[m.first.captured]}, que estaba sin defensa.`
  if (m.gain >= 2) return `La buena era ${san}: gana material${m.gain >= 3 ? ' (una pieza o más)' : ''}.`
  if (m.first && new Chess(fen).isCheck() === false && m.first.san.includes('+')) return `La buena era ${san}: con jaque, el rival no tiene tiempo para nada más.`
  return `La buena era ${san}.`
}
