import { fetchJson } from '../../lib/fetchJson'
import { identifyOpening, parseOpening, type Opening, type OpeningTuple } from '../../lib/openings'
import { openingIndex, type OpeningIndex } from '../../lib/gameOpening'
import { t } from '../../i18n'

/** Lee el libro (public/data/openings.json) una sola vez; si falla, el siguiente intento vuelve a descargar. */
function once<T>(read: (list: OpeningTuple[]) => T): () => Promise<T> {
  let saved: Promise<T> | null = null
  return () => {
    if (!saved) {
      const p = fetchJson<{ openings: OpeningTuple[] }>(`${import.meta.env.BASE_URL}data/openings.json`, t('las aperturas')).then((d) => read(d.openings))
      saved = p
      p.catch(() => {
        if (saved === p) saved = null
      })
    }
    return saved
  }
}

/** Libro de aperturas (public/data/openings.json), descargado una vez. */
export const loadOpenings: () => Promise<Opening[]> = once((list) => list.map(parseOpening))

/** Posición → apertura, para saber cuál se jugó en cada partida. */
export const loadOpeningIndex: () => Promise<OpeningIndex> = once(openingIndex)

/** ECO de una línea concreta (la apertura más larga del libro que contiene), o `fallback` si no se encuentra. */
export function ecoForLine(book: Opening[], uci: string[], fallback: string): string {
  return identifyOpening(book, uci)?.eco ?? fallback
}
