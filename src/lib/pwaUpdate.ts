/**
 * Actualización de la PWA con aviso (registerType: 'prompt'): el service worker nuevo espera hasta que el usuario
 * pulsa «Actualizar» o cierra la app. Así no se recarga sola en mitad de un reto o de la prueba de nivel.
 */

export const UPDATE_EVENT = 'jaque:update-ready'

let ready = false
let apply: ((reload?: boolean) => Promise<void>) | null = null

export function registerPwa(): void {
  void import('virtual:pwa-register').then(({ registerSW }) => {
    apply = registerSW({
      immediate: true,
      onNeedRefresh() {
        ready = true
        window.dispatchEvent(new Event(UPDATE_EVENT))
      },
    })
  })
}

export const updateReady = () => ready

/** Activa la versión nueva y recarga la página. */
export function applyUpdate(): void {
  if (apply) void apply(true)
  else window.location.reload()
}
