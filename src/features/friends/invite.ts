import { parseFriendInput } from '../../lib/friends'
import { isNative } from '../../lib/native'

/**
 * Enlace de invitación (`/?amigo=CÓDIGO`). Al abrirlo se guarda el código hasta que se acepta o se descarta: quien llega
 * de nuevas pasa antes por la introducción y por el inicio de sesión. Nunca se añade a nadie sin pulsar el botón.
 */
const KEY = 'jaque:invite'
const WEB = 'https://jaque-9e3.pages.dev'

export const inviteUrl = (code: string) => `${isNative() ? WEB : location.origin}/?amigo=${code}`

/** El mismo enlace para la app Android instalada (esquema propio, ver `initNative`). */
export const inviteAppUrl = (code: string) => `app.jaque://auth/?amigo=${code}`

/** Guarda la invitación de la URL, si la hay. */
export function captureInvite(search = location.search): boolean {
  const code = new URLSearchParams(search).has('amigo') ? parseFriendInput(search) : null
  if (code) localStorage.setItem(KEY, code)
  return !!code
}

export const pendingInvite = (): string | null => localStorage.getItem(KEY)
export const clearInvite = () => localStorage.removeItem(KEY)
