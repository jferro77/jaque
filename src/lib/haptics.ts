import { isNative } from './native'

const KEY = 'jaque:haptics'

/** Vibración activada (Ajustes › Apariencia). */
export const hapticsEnabled = () => typeof localStorage === 'undefined' || localStorage.getItem(KEY) !== 'off'
export const setHapticsEnabled = (on: boolean) => (on ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, 'off'))

/**
 * Tipos de vibración: `light` toque, `success` acierto/logro, `error` fallo (suave), `heavy` subida de nivel o cofre.
 * Patrones del navegador en ms (vibrar, pausa, vibrar…).
 */
export type BuzzKind = 'light' | 'success' | 'error' | 'heavy'
export const BUZZ_PATTERN: Record<BuzzKind, number | number[]> = {
  light: 25,
  success: [30, 60, 50],
  error: [18, 40, 18],
  heavy: [60, 50, 40, 50, 90],
}

/** Vibración corta: Capacitor Haptics en la app; `navigator.vibrate` en el navegador (si lo admite). */
export async function buzz(kind: BuzzKind = 'light') {
  if (!hapticsEnabled()) return
  try {
    if (isNative()) {
      const { Haptics, ImpactStyle, NotificationType } = await import('@capacitor/haptics')
      if (kind === 'success') await Haptics.notification({ type: NotificationType.Success })
      else if (kind === 'error') await Haptics.notification({ type: NotificationType.Warning })
      else if (kind === 'heavy') await Haptics.impact({ style: ImpactStyle.Heavy })
      else await Haptics.impact({ style: ImpactStyle.Medium })
      return
    }
    navigator.vibrate?.(BUZZ_PATTERN[kind])
  } catch {
    // Sin vibración disponible: no pasa nada.
  }
}
