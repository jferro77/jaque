import { Chess } from '../../lib/chessjs'
import { REPERTOIRES } from '../../content/repertoireData'
import { sanLineToUci, type Color } from '../../lib/chess'
import { db, type RepertoireLine } from '../../lib/db'
import { practiceLine, type GameOpening } from '../../lib/gameOpening'
import { lineId } from '../../lib/openings'
import type { ImportedGame } from '../../lib/types'

/** Líneas de los repertorios del curso para un color, las de los niveles más cercanos al tuyo primero. */
function courseLines(color: Color, level: number): RepertoireLine[] {
  const start = new Chess().fen()
  return REPERTOIRES.filter((o) => (o.slot === 'white') === (color === 'white'))
    .sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level))
    .flatMap((o) =>
      o.lines.map((l) => {
        const uci = sanLineToUci(start, l.san.split(' '))
        return { id: lineId(color, uci), name: `${o.name} — ${l.name}`, eco: o.eco, color, uci, addedAt: 0, repId: o.id }
      }),
    )
}

/** Qué hay para practicar la apertura de una partida: primero tu repertorio; si no, el del curso. */
export async function lineForGame(game: ImportedGame, opening: GameOpening, level: number): Promise<{ line: RepertoireLine; own: boolean } | null> {
  const own = practiceLine(game.moves, opening, game.userColor, await db.repertoire.toArray())
  if (own) return { line: own, own: true }
  const line = practiceLine(game.moves, opening, game.userColor, courseLines(game.userColor, level))
  return line ? { line, own: false } : null
}

/** La línea con ese id, de tu repertorio o del curso. */
export async function findLine(id: string): Promise<{ line: RepertoireLine; own: boolean; learned: boolean } | null> {
  const mine = await db.repertoire.get(id)
  if (mine) return { line: mine, own: true, learned: (await db.cards.where('ref').equals(id).count()) > 0 }
  const line = courseLines(id.startsWith('b') ? 'black' : 'white', 1).find((l) => l.id === id)
  return line ? { line, own: false, learned: false } : null
}
