/** Diversión F7: hasta cuándo se ha mirado la vitrina en este dispositivo (lo desbloqueado después sale «Nuevo»). */
const KEY = 'jaque:vitrinaSeen'

export const getSeen = () => Number(localStorage.getItem(KEY) ?? 0)
export const markSeen = (now = Date.now()) => localStorage.setItem(KEY, String(now))

/** Cuántos desbloqueables nuevos hay sin mirar. */
export function freshCount(unlocked: Record<string, number>, seen = getSeen()): number {
  return Object.values(unlocked).filter((at) => at > seen).length
}
