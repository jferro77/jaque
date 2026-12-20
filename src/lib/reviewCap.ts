/**
 * MEJ-006: tope de repasos por día. Los repasos vencidos que pasan del tope no se pierden: siguen vencidos y salen
 * los días siguientes (primero los más antiguos), así el atasco tras días sin entrar se reparte solo.
 */

/** Opciones del ajuste «Repasos máximos al día»; 0 = sin tope. */
export const REVIEW_CAP_OPTIONS = [15, 30, 50, 100, 0] as const
export const DEFAULT_REVIEW_CAP = 50
/** Clave de `settings` del tope (se sincroniza con la cuenta). */
export const REVIEW_CAP_KEY = 'reviewCap'
/** Clave de `settings` con los repasos hechos hoy. */
export const REVIEWS_DONE_KEY = 'reviewsDone'

/** Tipos de tarjeta que cuentan para el tope (las de «Remata tu ventaja» van aparte, son pocas). */
export const CAPPED_KINDS = new Set(['puzzle', 'opening', 'mistake', 'lesson'])

export interface ReviewsDone {
  day: string
  n: number
}

/** Día local AAAA-MM-DD. */
export function localDay(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`
}

/** Repasos hechos hoy según lo guardado (otro día cuenta como 0). */
export const doneToday = (s: ReviewsDone | null | undefined, day: string): number => (s && s.day === day ? s.n : 0)

/** Suma un repaso al contador de hoy. */
export const bumpDone = (s: ReviewsDone | null | undefined, day: string): ReviewsDone => ({ day, n: doneToday(s, day) + 1 })

/** Cuántos repasos quedan hoy (Infinity sin tope). */
export function remaining(cap: number, done: number): number {
  return cap > 0 ? Math.max(0, cap - done) : Infinity
}

/**
 * Ids de las tarjetas vencidas que tocan hoy: las más antiguas primero, hasta agotar lo que queda del tope.
 * Las de tipos sin tope pasan siempre.
 */
export function allowedDue<T extends { id: string; kind: string; due: number }>(due: T[], cap: number, done: number): Set<string> {
  const left = remaining(cap, done)
  const capped = due.filter((c) => CAPPED_KINDS.has(c.kind)).sort((a, b) => a.due - b.due || a.id.localeCompare(b.id))
  const ok = new Set(due.filter((c) => !CAPPED_KINDS.has(c.kind)).map((c) => c.id))
  for (const c of capped.slice(0, left === Infinity ? capped.length : left)) ok.add(c.id)
  return ok
}
