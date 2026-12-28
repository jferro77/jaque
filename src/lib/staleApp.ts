/**
 * App abierta mientras se publica una versión nueva: los trozos de la anterior desaparecen del servidor y la pantalla
 * (o la lección, o la guía) que aún no se había cargado ya no existe. Aquí se reconoce ese fallo y se pone la app al día
 * recargando en la misma dirección. Como mucho una vez cada poco: si no era eso, se enseña el error de siempre.
 */

const KEY = 'jaque:refreshed-at'
const AGAIN_MS = 60_000
/** Lo que se espera a que el service worker nuevo termine de descargarse. */
const INSTALL_MS = 15_000

/** ¿Es «no se pudo descargar un trozo de la app»? Cada navegador lo dice a su manera (Chrome, Firefox, Safari, Vite). */
export const isPartError = (e: unknown): boolean =>
  /dynamically imported module|importing a module script failed|unable to preload css/i.test(e instanceof Error ? e.message : String(e))

/** ¿Merece la pena recargar? Sin conexión, no; recién recargada, tampoco (sería un bucle). */
export const mayRefresh = (online: boolean, last: number, now: number): boolean => online && !(now - last < AGAIN_MS && now >= last)

/** Descarga y activa el service worker nuevo, si lo hay: si no, la recarga volvería a dar la versión antigua. */
async function takeNewWorker(): Promise<void> {
  const reg = await navigator.serviceWorker?.getRegistration()
  if (!reg) return
  await reg.update()
  const worker = reg.installing ?? reg.waiting
  if (!worker) return
  const reached = (states: ServiceWorkerState[]) =>
    new Promise<void>((ok) => {
      const look = () => {
        if (states.includes(worker.state)) ok()
      }
      worker.addEventListener('statechange', look)
      look()
    })
  await reached(['installed', 'activated', 'redundant'])
  worker.postMessage({ type: 'SKIP_WAITING' })
  await reached(['activated', 'redundant'])
}

/** Recarga la página con la última versión publicada (una recarga normal seguiría con la antigua guardada). */
export async function refreshApp(): Promise<void> {
  await Promise.race([takeNewWorker().catch(() => {}), new Promise((ok) => setTimeout(ok, INSTALL_MS))])
  location.reload()
}

/**
 * Si el error es de un trozo que ya no está, pone la app al día y devuelve `true` (la página está a punto de recargarse).
 * Solo donde la pantalla no se puede mostrar: un fallo en segundo plano no debe recargar en mitad de un ejercicio.
 */
export function recoverPart(e: unknown): boolean {
  if (!isPartError(e)) return false
  try {
    if (!mayRefresh(navigator.onLine, Number(sessionStorage.getItem(KEY) ?? 0), Date.now())) return false
    sessionStorage.setItem(KEY, String(Date.now()))
  } catch {
    // Almacenamiento bloqueado: sin saber si ya se recargó, mejor el aviso con su botón que un bucle.
    return false
  }
  void refreshApp()
  return true
}
