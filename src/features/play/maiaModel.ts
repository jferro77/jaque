import { parseWeights, gunzipIfNeeded, type MaiaWeights } from '../../lib/maia/weights'
import { maiaRating } from '../../lib/bot'

/**
 * Modelos de Maia-1 (CSSLab/maia-chess, GPL-3) servidos desde `public/maia/` (≈1,3 MB cada uno, gzip).
 * Se piden solo al jugar contra el rival «humano» o con «Descargar todo»; el service worker los guarda
 * (`runtimeCaching`), así que después funcionan sin conexión.
 */
export const maiaUrl = (rating: number) => `${import.meta.env.BASE_URL}maia/maia-${rating}.bin`

const loaded = new Map<number, Promise<MaiaWeights>>()

/** Red del nivel (1–5), descargada y leída una vez (se guarda la última usada). Lanza si no se puede. */
export function loadMaia(level: number): Promise<MaiaWeights> {
  const rating = maiaRating(level)
  let p = loaded.get(rating)
  if (!p) {
    // Solo una red en memoria (≈4 MB ya leída): al cambiar de nivel se suelta la anterior (móviles con poca RAM).
    loaded.clear()
    p = (async () => {
      const r = await fetch(maiaUrl(rating))
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return parseWeights(await gunzipIfNeeded(new Uint8Array(await r.arrayBuffer())))
    })()
    // Un fallo (sin conexión) no se queda guardado: se reintenta en la próxima partida.
    p.catch(() => loaded.delete(rating))
    loaded.set(rating, p)
  }
  return p
}
