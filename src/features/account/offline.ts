import { isNative } from '../../lib/native'
import { t } from '../../i18n'
import { MAIA_RATINGS } from '../../lib/bot'
import { EXPLORER_FILES } from '../../lib/explorer'

/**
 * «Descargar todo para usar sin conexión»: el precache del service worker solo lleva el armazón de la app;
 * las lecciones, los repertorios y el motor se guardan al usarlos (runtimeCaching en vite.config.ts).
 * Esto los pide todos de golpe para que el service worker los guarde.
 */

/** Solo en la web con service worker (en la app nativa todo va dentro del paquete). */
export const offlineDownloadAvailable = () => typeof navigator !== 'undefined' && 'serviceWorker' in navigator && !isNative()

const ENGINE = ['stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm']
/** Datos pequeños que no dependen de tu rating: NEW-006 «¿Cuál no pierde?» (29 KB) y NEW-015 estadísticas de apertura. */
const DATA = ['data/safe-moves.json', ...EXPLORER_FILES]
/** NEW-014: redes del rival «humano» (Maia-1, ≈1,3 MB cada una). */
const MAIA = MAIA_RATINGS.map((r) => `maia/maia-${r}.bin`)
const DONE_KEY = 'jaque:offline-at'

export const offlineDownloadedAt = (): number | null => Number(localStorage.getItem(DONE_KEY)) || null

/** Descarga lecciones, repertorios, motor, rival humano y datos pequeños; `onProgress(hechos, total)`. Lanza si algo falla. */
export async function downloadAll(onProgress: (done: number, total: number) => void): Promise<void> {
  if (!navigator.serviceWorker.controller) throw new Error(t('Recarga la página y vuelve a intentarlo: el modo sin conexión aún no está activo.'))
  const [{ loaders }, { guideDownloads }] = await Promise.all([import('../../content/lessonLoaders'), import('../../content/guides')])
  const tasks: (() => Promise<unknown>)[] = [
    ...Object.values(loaders),
    () => import('../../content/repertoireData'),
    ...guideDownloads(),
    ...[...ENGINE.map((f) => `engine/${f}`), ...DATA, ...MAIA].map((f) => async () => {
      const r = await fetch(`${import.meta.env.BASE_URL}${f}`)
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      await r.arrayBuffer()
    }),
  ]
  let done = 0
  let failed = 0
  onProgress(0, tasks.length)
  // De 6 en 6: rápido sin saturar la conexión.
  const queue = [...tasks]
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let t = queue.shift(); t; t = queue.shift()) {
        try {
          await t()
        } catch {
          failed++
        }
        onProgress(++done, tasks.length)
      }
    }),
  )
  if (failed) throw new Error(t('No se pudieron descargar {failed} de {total} ficheros. Comprueba la conexión e inténtalo de nuevo.', { failed, total: tasks.length }))
  localStorage.setItem(DONE_KEY, String(Date.now()))
}
