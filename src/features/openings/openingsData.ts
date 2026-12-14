import { fetchJson } from '../../lib/fetchJson'
import { identifyOpening, parseOpening, type Opening, type OpeningTuple } from '../../lib/openings'
import { t } from '../../i18n'

let openingsP: Promise<Opening[]> | null = null

/** Libro de aperturas (public/data/openings.json), descargado una vez. */
export function loadOpenings(): Promise<Opening[]> {
  if (!openingsP) {
    const p = fetchJson<{ openings: OpeningTuple[] }>(`${import.meta.env.BASE_URL}data/openings.json`, t('las aperturas')).then((d) =>
      d.openings.map(parseOpening),
    )
    openingsP = p
    // Si falla, el siguiente intento vuelve a descargar.
    p.catch(() => {
      if (openingsP === p) openingsP = null
    })
  }
  return openingsP
}

/** ECO de una línea concreta (la apertura más larga del libro que contiene), o `fallback` si no se encuentra. */
export function ecoForLine(book: Opening[], uci: string[], fallback: string): string {
  return identifyOpening(book, uci)?.eco ?? fallback
}
