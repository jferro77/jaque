import { Chess, type PieceSymbol, type Square } from './chessjs.ts'
import { playUci } from './chess.ts'
import { THE_PIECE } from './review.ts'
import { t } from '../i18n/index.ts'

/**
 * Idea de una jugada de apertura en una frase (M-07): qué hace (desarrolla, ocupa el centro, enroca,
 * prepara el fianchetto, quita casillas…) y si ataca algo. Heurística propia sobre la posición, sin motor;
 * la usa el entrenador de aperturas en el momento de jugar cada jugada.
 */

const CENTER: Square[] = ['d4', 'e4', 'd5', 'e5']
const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 }

export function moveIdea(fen: string, uci: string): string {
  const chess = new Chess(fen)
  const me = chess.turn()
  const m = playUci(chess, uci)
  if (!m) return ''
  const home = me === 'w' ? '1' : '8'
  const parts: string[] = []
  /** Lo que además consigue: «controla d4», «ataca el peón de e5». */
  const extras: string[] = []
  const file = m.to[0]
  const rank = Number(m.to[1])
  const rel = me === 'w' ? rank : 9 - rank // fila desde tu lado

  const and = ` ${t('y')} `
  if (m.isKingsideCastle() || m.isQueensideCastle()) parts.push(t('Enroca: el rey a salvo y la torre se acerca al centro'))
  else if (m.captured) {
    parts.push(t('Captura {piece} de {sq}', { piece: THE_PIECE[m.captured], sq: m.to }))
  } else if (m.piece === 'p') {
    if ((file === 'd' || file === 'e') && rel === 4) parts.push(t('Ocupa el centro con un peón'))
    else if ((file === 'c' || file === 'f') && rel === 4) parts.push(t('Lucha por el centro con el peón de {file}', { file }))
    else if ((file === 'd' || file === 'e') && rel === 3) parts.push(t('Sostiene el centro y abre paso al alfil'))
    else if ((file === 'g' || file === 'b') && rel === 3) parts.push(t('Prepara el fianchetto: el alfil irá a {sq}', { sq: `${file === 'g' ? 'g' : 'b'}${me === 'w' ? '2' : '7'}` }))
    else if ((file === 'h' || file === 'a') && rel === 3) {
      const sq = `${file === 'h' ? 'g' : 'b'}${me === 'w' ? '4' : '5'}`
      parts.push(t('Quita la casilla {sq} a las piezas rivales', { sq }))
    } else if (file === 'c' && rel === 3) parts.push(t('Prepara {sq} con el apoyo del peón', { sq: me === 'w' ? 'd4' : 'd5' }))
    else if (rel === 5) parts.push(t('Gana espacio'))
    else parts.push(t('Mueve un peón'))
  } else if ((m.piece === 'n' || m.piece === 'b') && m.from[1] === home) {
    const controls = CENTER.filter((sq) => chess.get(sq)?.color !== (me === 'w' ? 'b' : 'w') && chess.attackers(sq, me).includes(m.to as Square))
    parts.push(t('Desarrolla {piece}', { piece: THE_PIECE[m.piece] }))
    if (controls.length) extras.push(t('controla {squares}', { squares: controls.join(and) }))
  } else if (m.piece === 'q') parts.push(t('Activa la dama'))
  else if (m.piece === 'r') parts.push(t('Activa la torre'))
  else if (m.piece === 'k') parts.push(t('Mueve el rey'))
  else parts.push(t('Recoloca {piece}', { piece: THE_PIECE[m.piece] }))

  const them = me === 'w' ? 'b' : 'w'
  if (chess.isCheck()) parts.push(t('con jaque'))
  else {
    // ¿Ataca algo la pieza movida? Lo más valioso que no esté defendido o valga más que ella.
    let target: { sq: Square; t: PieceSymbol } | null = null
    for (const row of chess.board())
      for (const p of row) {
        if (!p || p.color !== them || p.type === 'k') continue
        if (!chess.attackers(p.square, me).includes(m.to as Square)) continue
        const loose = !chess.attackers(p.square, them).length
        if ((loose || VALUE[p.type] > VALUE[m.piece]) && (!target || VALUE[p.type] > VALUE[target.t])) target = { sq: p.square, t: p.type }
      }
    if (target) extras.push(t('ataca {piece} de {sq}', { piece: THE_PIECE[target.t], sq: target.sq }))
    else if (m.piece === 'p') {
      // Un peón que golpea un peón central: la idea de c4 en el Gambito de Dama o de …c5 contra d4.
      const hit = CENTER.find((sq) => chess.get(sq)?.color === them && chess.get(sq)?.type === 'p' && chess.attackers(sq, me).includes(m.to as Square))
      if (hit) extras.push(t('presiona el peón de {sq}', { sq: hit }))
    }
  }
  const tail = extras.length > 1 ? `, ${extras.slice(0, -1).join(', ')}${and}${extras.at(-1)}` : extras.length ? `${and}${extras[0]}` : ''
  return `${parts.join(' ')}${tail}.`
}
