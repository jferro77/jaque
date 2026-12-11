import type { Color } from '../lib/chess.ts'
import type { RepOption, RepSlot } from '../lib/repertoire.ts'

/**
 * Repertorios del curso por nivel (docs/curriculum.md § Repertorios), un fichero por opción en src/content/repertoires/.
 * El usuario elige una opción por casilla; cambia qué apertura estudia, no el resto del temario.
 * Cada opción trae su línea principal y las respuestas a las desviaciones habituales (SAN inglesa);
 * `npm run validate:content` comprueba legalidad, coherencia y cada jugada del alumno con Stockfish.
 */

export type { RepOption, RepSlot }
export const SLOT_NAMES: Record<RepSlot, string> = { white: 'Con blancas', vsE4: 'Contra 1.e4', vsD4: 'Contra 1.d4' }
export const SLOT_COLOR: Record<RepSlot, Color> = { white: 'white', vsE4: 'black', vsD4: 'black' }

const modules = import.meta.glob<RepOption>('./repertoires/*.json', { eager: true, import: 'default' })
const ORDER: RepSlot[] = ['white', 'vsE4', 'vsD4']

export const REPERTOIRES: (RepOption & { san: string })[] = Object.values(modules)
  .sort((a, b) => a.level - b.level || ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot) || a.id.localeCompare(b.id))
  .map((o) => ({ ...o, san: o.lines[0].san }))

export function optionsFor(level: number, slot: RepSlot) {
  return REPERTOIRES.filter((o) => o.level === level && o.slot === slot)
}
