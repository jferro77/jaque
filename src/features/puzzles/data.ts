import { fetchJson } from '../../lib/fetchJson'
import { bandFor, parsePuzzle, type Puzzle, type PuzzleIndex, type PuzzleTuple } from '../../lib/puzzles'
import { t } from '../../i18n'

const BASE = `${import.meta.env.BASE_URL}data/puzzles/`
let indexP: Promise<PuzzleIndex> | null = null
const bands = new Map<string, Promise<Puzzle[]>>()

/** Mensaje de las pantallas de puzzles cuando falla la carga. */
export const PUZZLES_LOAD_ERROR = t('No se pudieron cargar los puzzles')

export function loadPuzzleIndex(): Promise<PuzzleIndex> {
  if (!indexP) {
    const p = fetchJson<PuzzleIndex>(BASE + 'index.json', t('los puzzles'))
    indexP = p
    // Un fallo no se queda guardado: el siguiente intento vuelve a descargar.
    p.catch(() => {
      if (indexP === p) indexP = null
    })
  }
  return indexP
}

export function loadBand(file: string): Promise<Puzzle[]> {
  let p = bands.get(file)
  if (!p) {
    const q = fetchJson<PuzzleTuple[]>(BASE + file, t('los puzzles')).then((rows) => rows.map(parsePuzzle))
    bands.set(file, q)
    q.catch(() => {
      if (bands.get(file) === q) bands.delete(file)
    })
    p = q
  }
  return p
}

/** Franjas ordenadas por cercanía al rating (la suya primero). */
export async function bandsByDistance(rating: number) {
  const idx = await loadPuzzleIndex()
  const own = bandFor(rating, idx.bands)
  return [...idx.bands].sort((a, b) => Math.abs(a.min - own.min) - Math.abs(b.min - own.min))
}

/** Busca un puzzle por id recorriendo las franjas (para el repaso). */
export async function findPuzzle(id: string, ratingHint: number): Promise<Puzzle | undefined> {
  for (const b of await bandsByDistance(ratingHint)) {
    const hit = (await loadBand(b.file)).find((p) => p.id === id)
    if (hit) return hit
  }
  return undefined
}
