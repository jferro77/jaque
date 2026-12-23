/** Tutorial guiado: 'pending' = toca enseñarlo al llegar a Inicio; 'done' = visto o saltado. */
const KEY = 'jaque:tour'

/** Evento para abrirlo a mano desde cualquier pantalla (menú y Ajustes). */
const TOUR_EVENT = 'jaque:tour-open'

/** Se llama al terminar (o saltar) la introducción; a quien ya lo vio no se le repite. */
export function queueTour() {
  if (localStorage.getItem(KEY) !== 'done') localStorage.setItem(KEY, 'pending')
}

export const tourPending = () => localStorage.getItem(KEY) === 'pending'
export const tourSeen = () => localStorage.setItem(KEY, 'done')

export const openTour = () => window.dispatchEvent(new CustomEvent(TOUR_EVENT))

export function onOpenTour(handler: () => void): () => void {
  window.addEventListener(TOUR_EVENT, handler)
  return () => window.removeEventListener(TOUR_EVENT, handler)
}
