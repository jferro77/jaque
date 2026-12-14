// Comprobación de los puzzles de public/data/puzzles (Fase 2b). Lógica pura: el script la aplica a los ficheros.
// Separa «error nuestro» (algo que rompe la app o que generamos mal) de «dato de Lichess» (así viene la base:
// se documenta y, si molesta, se filtra al generar).

import { Chess } from 'chess.js'
import { positionKey } from '../../src/lib/chess.ts'
import { META_THEMES, THEME_NAMES, THEME_NAMES_EN } from '../../src/lib/puzzles.ts'
import { ratingBand, type PuzzleTuple } from './puzzles.ts'

export type Origin = 'ours' | 'lichess'

export interface Finding {
  origin: Origin
  kind: string
  id: string
  detail?: string
}

export interface BandFile {
  min: number
  max: number | null
  file: string
  count: number
}

export interface IndexFile {
  total: number
  bands: BandFile[]
  themes: Record<string, number>
}

/** Qué significa cada tipo de hallazgo (para el informe). */
export const KINDS: Record<string, { origin: Origin; text: string }> = {
  shape: { origin: 'ours', text: 'Tupla mal formada (campos o tipos)' },
  fen: { origin: 'ours', text: 'FEN inválido' },
  moves: { origin: 'ours', text: 'Número de jugadas impar o menor que 2 (rival + usuario)' },
  illegal: { origin: 'ours', text: 'Jugada ilegal en la solución' },
  wrongFile: { origin: 'ours', text: 'Puzzle en un fichero que no es el de su franja' },
  dupId: { origin: 'ours', text: 'Mismo id en dos sitios' },
  untranslated: { origin: 'ours', text: 'Tema sin nombre en español o en inglés' },
  index: { origin: 'ours', text: 'index.json no cuadra con los ficheros' },
  mateNotMate: { origin: 'lichess', text: 'Marcado como mate, pero la solución no acaba en mate' },
  mateInN: { origin: 'lichess', text: 'mateInN no coincide con la longitud de la solución' },
  dupPosition: { origin: 'lichess', text: 'Misma posición de partida que otro puzzle (otro id)' },
  edgeRating: { origin: 'lichess', text: 'Rating fuera del rango nominal de la franja extrema (acotada por diseño)' },
}

const add = (out: Finding[], kind: string, id: string, detail?: string) => out.push({ origin: KINDS[kind].origin, kind, id, detail })

/** Comprueba un puzzle suelto. `band` es la franja del fichero donde está. Devuelve la clave de su posición inicial. */
export function checkPuzzle(tuple: unknown, band: BandFile, out: Finding[]): { id: string; key: string } | null {
  if (
    !Array.isArray(tuple) ||
    tuple.length !== 5 ||
    typeof tuple[0] !== 'string' ||
    typeof tuple[1] !== 'string' ||
    typeof tuple[2] !== 'string' ||
    typeof tuple[3] !== 'number' ||
    typeof tuple[4] !== 'string'
  ) {
    add(out, 'shape', Array.isArray(tuple) ? String(tuple[0]) : '?')
    return null
  }
  const [id, fen, movesStr, rating, themesStr] = tuple as PuzzleTuple
  let chess: Chess
  try {
    chess = new Chess(fen)
  } catch {
    add(out, 'fen', id, fen)
    return null
  }
  const moves = movesStr.split(' ')
  if (moves.length < 2 || moves.length % 2) add(out, 'moves', id, String(moves.length))
  let key = ''
  for (let i = 0; i < moves.length; i++) {
    const u = moves[i]
    try {
      chess.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })
    } catch {
      add(out, 'illegal', id, `${i}: ${u}`)
      return null
    }
    if (i === 0) key = positionKey(chess.fen())
  }
  const themes = themesStr.split(' ').filter(Boolean)
  const mateIn = themes.map((t) => /^mateIn(\d)$/.exec(t)).find(Boolean)
  if (themes.includes('mate') && !chess.isCheckmate()) add(out, 'mateNotMate', id)
  if (mateIn && Number(mateIn[1]) !== moves.length / 2 && Number(mateIn[1]) < 5) add(out, 'mateInN', id, `${mateIn[0]}, ${moves.length / 2} jugadas`)
  for (const t of themes)
    if (!META_THEMES.has(t) && (!THEME_NAMES[t] || !THEME_NAMES_EN[t])) add(out, 'untranslated', id, t)
  if (ratingBand(rating) !== band.min) add(out, 'wrongFile', id, `${rating} en ${band.file}`)
  else if (rating < band.min || (band.max !== null && rating > band.max)) add(out, 'edgeRating', id, `${rating} en ${band.file}`)
  return { id, key }
}

/** Comprueba todos los ficheros contra el índice: duplicados, recuentos y temas. */
export function checkAll(index: IndexFile, files: Record<string, unknown[]>): Finding[] {
  const out: Finding[] = []
  const ids = new Map<string, string>()
  const keys = new Map<string, string>()
  const themes: Record<string, number> = {}
  let total = 0
  for (const band of index.bands) {
    const list = files[band.file] ?? []
    if (list.length !== band.count) add(out, 'index', band.file, `count ${band.count}, hay ${list.length}`)
    total += list.length
    for (const tuple of list) {
      const r = checkPuzzle(tuple, band, out)
      if (!r) continue
      for (const t of String((tuple as PuzzleTuple)[4]).split(' ').filter(Boolean)) themes[t] = (themes[t] ?? 0) + 1
      if (ids.has(r.id)) {
        add(out, 'dupId', r.id, `${ids.get(r.id)} y ${band.file}`)
        continue
      }
      ids.set(r.id, band.file)
      const other = keys.get(r.key)
      if (other) add(out, 'dupPosition', r.id, `= ${other}`)
      else keys.set(r.key, r.id)
    }
  }
  if (total !== index.total) add(out, 'index', 'total', `${index.total}, hay ${total}`)
  for (const t of new Set([...Object.keys(themes), ...Object.keys(index.themes)]))
    if ((themes[t] ?? 0) !== (index.themes[t] ?? 0)) add(out, 'index', `tema ${t}`, `${index.themes[t] ?? 0}, hay ${themes[t] ?? 0}`)
  return out
}

/** Recuento por tipo, en el orden de KINDS. */
export function summarize(findings: Finding[]): { kind: string; origin: Origin; count: number; examples: string[] }[] {
  return Object.entries(KINDS)
    .map(([kind, k]) => {
      const f = findings.filter((x) => x.kind === kind)
      return { kind, origin: k.origin, count: f.length, examples: f.slice(0, 5).map((x) => (x.detail ? `${x.id} (${x.detail})` : x.id)) }
    })
    .filter((s) => s.count)
}
