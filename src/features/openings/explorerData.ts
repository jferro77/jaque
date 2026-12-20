import { useEffect, useState } from 'react'
import { fetchJson } from '../../lib/fetchJson'
import type { ExplorerData } from '../../lib/explorer'
import { REPERTOIRES } from '../../content/repertoireData'
import type { RepertoireLine } from '../../lib/db'
import { t } from '../../i18n'
import { localSan } from '../../lib/openings'

/** NEW-015: un fichero por nivel (franja de rating), public/data/explorer/n<nivel>.json; se descarga una vez. */
const cache = new Map<number, Promise<ExplorerData>>()

export function loadExplorer(level: number): Promise<ExplorerData> {
  const l = Math.min(5, Math.max(1, Math.round(level)))
  let p = cache.get(l)
  if (!p) {
    p = fetchJson<ExplorerData>(`${import.meta.env.BASE_URL}data/explorer/n${l}.json`, t('las estadísticas de apertura'))
    cache.set(l, p)
    // Si falla (sin conexión y sin caché), el siguiente intento vuelve a descargar.
    p.catch(() => cache.delete(l))
  }
  return p
}

/** Nivel de los datos de una línea: el de su repertorio del curso o, si es suelta, el tuyo. */
export const lineLevel = (line: Pick<RepertoireLine, 'repId'> | undefined, userLevel: number) =>
  REPERTOIRES.find((r) => r.id === line?.repId)?.level ?? userLevel

/** Datos de los niveles pedidos (los que falten, sin conexión, simplemente no salen). */
export function useExplorer(levels: number[]): Map<number, ExplorerData> {
  const [data, setData] = useState(() => new Map<number, ExplorerData>())
  const key = [...new Set(levels)].sort().join(',')
  useEffect(() => {
    let live = true
    for (const l of key ? key.split(',').map(Number) : [])
      loadExplorer(l).then(
        (d) => live && setData((m) => (m.get(l) === d ? m : new Map(m).set(l, d))),
        () => {},
      )
    return () => {
      live = false
    }
  }, [key])
  return data
}

/** «3.Cf3» / «3…Cc6»: jugada con su número, a partir de su índice (media jugada) en la línea. */
export const plyLabel = (i: number, san: string) => `${Math.floor(i / 2) + 1}${i % 2 === 0 ? '.' : '…'}${localSan(san)}`
