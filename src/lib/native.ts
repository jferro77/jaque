import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core'
import { offerShared } from './sharedText'

/** Esquema de los deep links de la app Android (ver `android/app/src/main/AndroidManifest.xml`). */
export const APP_SCHEME = 'app.jaque'

/** Complemento propio (`SharedTextPlugin.java`): texto o fichero PGN que otra app manda con «Compartir». */
interface SharedTextPlugin {
  take(): Promise<{ text?: string }>
  addListener(event: 'shared', fn: () => void): Promise<PluginListenerHandle>
}

async function receiveShared() {
  const plugin = registerPlugin<SharedTextPlugin>('SharedText')
  const take = async () => {
    const { text } = await plugin.take()
    if (text) offerShared(text)
  }
  await plugin.addListener('shared', () => void take())
  await take()
}

export const isNative = () => Capacitor.isNativePlatform()

/**
 * URL a la que vuelven Lichess (OAuth) y Supabase (enlace mágico, Google).
 * En la web es la propia página; en la app nativa, un deep link que abre la app.
 */
export function authReturnUrl(): string {
  return isNative() ? `${APP_SCHEME}://auth/` : location.origin + location.pathname
}

/**
 * Arranque nativo: oculta el splash y, cuando el sistema abre la app con un deep link
 * (`app.jaque://auth/?code=…`), recarga la app con su query/hash para que el código web
 * (callback de Lichess, sesión de Supabase) lo procese igual que en el navegador.
 */
export async function initNative() {
  if (!isNative()) return
  // Instalaciones antiguas registraron el service worker de la PWA, que sigue sirviendo la versión
  // vieja tras actualizar el APK: se quita (con sus cachés) y se recarga una vez.
  const regs = (await navigator.serviceWorker?.getRegistrations()) ?? []
  if (regs.length) {
    await Promise.all(regs.map((r) => r.unregister()))
    if ('caches' in window) await Promise.all((await caches.keys()).map((k) => caches.delete(k)))
    location.reload()
    return
  }
  const [{ App }, { SplashScreen }] = await Promise.all([import('@capacitor/app'), import('@capacitor/splash-screen')])
  App.addListener('appUrlOpen', ({ url }) => {
    if (!url.startsWith(`${APP_SCHEME}://`)) return
    const u = new URL(url.replace(`${APP_SCHEME}://`, 'https://x/'))
    location.href = `${location.origin}/${u.search}${u.hash}`
  })
  void receiveShared().catch((e: unknown) => console.warn('[jaque] compartir', e))
  await SplashScreen.hide()
}

/**
 * Botón atrás de Android. Con un oyente registrado, Capacitor deja de cerrar la app por su cuenta:
 * la app decide (volver en el historial, ir a Inicio o salir). Devuelve la función para quitarlo.
 */
export function onBackButton(handler: () => void): () => void {
  if (!isNative()) return () => {}
  let remove: (() => void) | null = null
  let cancelled = false
  import('@capacitor/app').then(async ({ App }) => {
    const l = await App.addListener('backButton', handler)
    if (cancelled) l.remove()
    else remove = () => l.remove()
  })
  return () => {
    cancelled = true
    remove?.()
  }
}

export async function exitApp() {
  if (!isNative()) return
  const { App } = await import('@capacitor/app')
  await App.exitApp()
}
