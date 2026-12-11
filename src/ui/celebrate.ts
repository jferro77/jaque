import type { View } from '../lib/route'
import type { IconName } from './Icon'

/**
 * Ventana de éxito («Sesión iniciada», «Lichess conectado»…). Cualquier parte de la app la abre con
 * `celebrate(...)`; la muestra `SuccessDialog`, montado una vez en App.
 */
export interface Celebration {
  title: string
  subtitle?: string
  icon?: IconName
  /** Datos que se acaban de conseguir (cuenta, rating, partidas importadas…). */
  details?: { label: string; value: string }[]
  /** Lo que ya puedes hacer gracias a esto. */
  unlocks?: string[]
  /** Botón principal; sin él, solo «Seguir». */
  action?: { label: string; view: View }
}

export const CELEBRATE_EVENT = 'jaque:celebrate'

export function celebrate(c: Celebration) {
  window.dispatchEvent(new CustomEvent<Celebration>(CELEBRATE_EVENT, { detail: c }))
}
