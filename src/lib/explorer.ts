import { Chess } from './chessjs.ts'
import type { Color } from './chess.ts'
import { playUci } from './chess.ts'

/**
 * NEW-015: estadísticas de partidas humanas por posición, precalculadas por scripts/build-explorer.ts
 * (public/data/explorer/n<nivel>.json, base abierta de Lichess, CC0). Sin llamadas en tiempo real.
 */

/** Ficheros de datos, uno por nivel (para «Descargar todo»). */
export const EXPLORER_FILES = [1, 2, 3, 4, 5].map((l) => `data/explorer/n${l}.json`)

/** [san sin jaques, partidas, victorias blancas, tablas] */
export type MoveTuple = [string, number, number, number]
export type ExplorerData = { band: [number, number]; games: number; pos: Record<string, MoveTuple[]> }

/** Porcentajes de victorias, tablas y derrotas desde el punto de vista de un bando (suman 100). */
export type Wdl = { win: number; draw: number; loss: number }

/** Estadística de una jugada en su posición, y la jugada que más juegan las personas ahí. */
export type MoveStat = Wdl & { san: string; n: number; top: string; isTop: boolean; total: number }

const normSan = (san: string) => san.replace(/[+#!?]/g, '')
const epd = (fen: string) => fen.split(' ').slice(0, 4).join(' ')

/** Porcentajes redondeados que suman 100 (el resto va al más grande). */
export function wdl([, n, w, d]: MoveTuple, color: Color): Wdl {
  if (n <= 0) return { win: 0, draw: 0, loss: 0 }
  const b = n - w - d
  const [mine, theirs] = color === 'white' ? [w, b] : [b, w]
  const win = Math.round((mine / n) * 100)
  const draw = Math.round((d / n) * 100)
  const loss = Math.round((theirs / n) * 100)
  const fix = 100 - win - draw - loss
  if (!fix) return { win, draw, loss }
  if (win >= loss && win >= draw) return { win: win + fix, draw, loss }
  if (loss >= draw) return { win, draw, loss: loss + fix }
  return { win, draw: draw + fix, loss }
}

/**
 * Estadística de la última jugada de `uci` (en la posición anterior), vista por `color`; undefined si no hay datos
 * de esa posición o de esa jugada.
 */
export function moveStat(data: ExplorerData | null | undefined, uci: readonly string[], color: Color): MoveStat | undefined {
  if (!data || !uci.length) return undefined
  const c = new Chess()
  for (const u of uci.slice(0, -1)) if (!playUci(c, u)) return undefined
  const moves = data.pos[epd(c.fen())]
  const m = playUci(c, uci[uci.length - 1])
  if (!moves?.length || !m) return undefined
  const san = normSan(m.san)
  const mine = moves.find((x) => x[0] === san)
  if (!mine) return undefined
  const top = moves[0]
  return { ...wdl(mine, color), san, n: mine[1], top: top[0], isTop: top[0] === san, total: moves.reduce((a, x) => a + x[1], 0) }
}

/** Las jugadas más jugadas por personas tras `uci` (hasta `max`), cada una con sus porcentajes para `color`. */
export function topMoves(data: ExplorerData | null | undefined, uci: readonly string[], color: Color, max = 3): (Wdl & { san: string; n: number })[] {
  if (!data) return []
  const c = new Chess()
  for (const u of uci) if (!playUci(c, u)) return []
  return (data.pos[epd(c.fen())] ?? []).slice(0, max).map((m) => ({ ...wdl(m, color), san: m[0], n: m[1] }))
}
