/** Nivel y partes hechas de una guía de apertura (lib/guide.ts). Aparte y sin chess.js: lo usa la sincronización. */

/** Cómo de en serio: 1 «La idea», 2 «Saber defenderme», 3 «Dominarla». Cada nivel incluye los anteriores. */
export type Depth = 1 | 2 | 3
export const DEPTHS: Depth[] = [1, 2, 3]

/** Ajuste sincronizado `guide:<id>`. */
export interface GuideProgress {
  /** 0: aún no ha elegido. */
  depth: Depth | 0
  /** Parte → primera vez que se terminó. */
  done: Record<string, number>
}
export const GUIDE_KEY = 'guide:'
export const NO_PROGRESS: GuideProgress = { depth: 0, done: {} }

/** Lo guardado (de otro dispositivo o de una copia) con la forma esperada. */
export function reviveGuideProgress(v: unknown): GuideProgress {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<GuideProgress>
  const done = o.done && typeof o.done === 'object' ? Object.fromEntries(Object.entries(o.done).filter(([, t]) => typeof t === 'number')) : {}
  return { depth: DEPTHS.includes(o.depth as Depth) ? (o.depth as Depth) : 0, done }
}

/** Dos dispositivos: vale lo aprendido en cualquiera de los dos y el nivel más alto. */
export function mergeGuideProgress(a: GuideProgress, b: GuideProgress): GuideProgress {
  const done = { ...a.done }
  for (const [k, t] of Object.entries(b.done)) done[k] = Math.min(done[k] ?? t, t)
  return { depth: Math.max(a.depth, b.depth) as Depth | 0, done }
}

/** Con qué jugadas empieza una apertura (`Guide`). Aquí, y no en `guide.ts`, porque el índice de guías va siempre cargado. */
interface Begins {
  start: string
  starts?: string[]
}
/** Todos los comienzos de una guía; el primero es el de su ficha. */
export const startsOf = (g: Begins): string[] => [g.start, ...(g.starts ?? [])]
/** ¿Se llega a la apertura con estas jugadas (o ya se está dentro)? */
export const inOpening = (g: Begins, san: string): boolean => startsOf(g).some((s) => `${san} `.startsWith(`${s} `))
