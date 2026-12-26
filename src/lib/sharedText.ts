/** Texto que llega de otra app con «Compartir» (Android): se guarda hasta que Partidas lo recoge. */
export const SHARED_EVENT = 'jaque:shared'

let waiting: string | null = null

export function offerShared(text: string) {
  waiting = text
  window.dispatchEvent(new Event(SHARED_EVENT))
}
export const peekShared = () => waiting
export const hasShared = () => waiting !== null
export function takeShared(): string | null {
  const text = waiting
  waiting = null
  return text
}
