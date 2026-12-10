// Lógica pura para convertir los TSV de lichess-org/chess-openings (CC0) a un JSON compacto.
import { Chess } from 'chess.js'

/** [eco, nombre, pgn, jugadas UCI separadas por espacios, EPD de la posición final]. */
export type OpeningTuple = [string, string, string, string, string]

export function parseOpeningsTsv(tsv: string): OpeningTuple[] {
  const out: OpeningTuple[] = []
  for (const line of tsv.split(/\r?\n/)) {
    const [eco, name, pgn] = line.split('\t')
    if (!eco || !name || !pgn || eco === 'eco') continue
    out.push(openingTuple(eco, name, pgn))
  }
  return out
}

export function openingTuple(eco: string, name: string, pgn: string): OpeningTuple {
  const chess = new Chess()
  chess.loadPgn(pgn)
  const uci = chess
    .history({ verbose: true })
    .map((m) => m.from + m.to + (m.promotion ?? ''))
    .join(' ')
  // EPD = FEN sin los contadores de medio movimiento y número de jugada.
  const epd = chess.fen().split(' ').slice(0, 4).join(' ')
  return [eco, name, pgn, uci, epd]
}
