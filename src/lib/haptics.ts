import { isNative } from './native'

/** Vibración corta: Capacitor Haptics en la app; `navigator.vibrate` en el navegador (si lo admite). */
export async function buzz(kind: 'light' | 'success' = 'light') {
  try {
    if (isNative()) {
      const { Haptics, ImpactStyle, NotificationType } = await import('@capacitor/haptics')
      if (kind === 'success') await Haptics.notification({ type: NotificationType.Success })
      else await Haptics.impact({ style: ImpactStyle.Medium })
      return
    }
    navigator.vibrate?.(kind === 'success' ? [30, 60, 50] : 25)
  } catch {
    // Sin vibración disponible: no pasa nada.
  }
}
