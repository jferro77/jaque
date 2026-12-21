import { lessonStars } from './lessonPath.ts'
import { MAX_FREEZES } from './streak.ts'

/**
 * Diversión F5 · Bucle de sesión (lógica pura): resultado común de una lección, un bloque de puzzles, un repaso o
 * una práctica; estrellas, combo (aciertos seguidos a la primera) y cofre de fin de sesión.
 *
 * Reglas de honestidad (docs/investigacion-motivacion.md): el combo premia la precisión, nunca la velocidad; el
 * cofre sale por una sesión perfecta (no al azar), su contenido se ve antes de abrirlo y hay un tope diario.
 */

/** Diversión F8: también puzzle del día, retos (Contrarreloj, Sin fallos…) y errores de tus partidas. */
export type SessionKind = 'lesson' | 'puzzles' | 'review' | 'practice' | 'defend' | 'daily' | 'rush' | 'mistakes'

export interface SessionResult {
  kind: SessionKind
  /** Ejercicios jugados (puzzles, ejercicios de repaso, preguntas de la lección o 1 en una práctica). */
  total: number
  /** Resueltos a la primera. */
  firstTry: number
  /** Mejor combo de la sesión. */
  bestCombo: number
  /** XP ganado durante la sesión (sin la bonificación de combo ni el cofre). */
  xp: number
  /** Id único de la sesión (semilla del cofre y referencia de su XP). */
  id: string
  /** Diversión F6: ejercicios «a punto de olvidarse» acertados a la primera (bonus de rescate al terminar). */
  rescues?: number
}

/** Precisión 0–1 (sin ejercicios cuenta como 1). */
export const sessionAccuracy = (r: Pick<SessionResult, 'total' | 'firstTry'>) => (r.total > 0 ? Math.min(1, r.firstTry / r.total) : 1)

/** Estrellas: las mismas reglas que las lecciones del mapa (3 = todo a la primera; 2 desde el 60 %). */
export const sessionStars = (r: Pick<SessionResult, 'total' | 'firstTry'>) => lessonStars(r.firstTry, r.total)

// ── Combo ──────────────────────────────────────────────────────────────────────────────────────────────────────

/** Combo tras un ejercicio: sube con cada acierto a la primera y vuelve a 0 con un fallo. */
export const nextCombo = (combo: number, firstTry: boolean) => (firstTry ? combo + 1 : 0)

/** Desde qué combo hay bonificación al terminar. */
export const COMBO_BONUS_FROM = 3
/** Tope de la bonificación de combo. */
export const COMBO_BONUS_MAX = 15

/** XP extra por el mejor combo de la sesión: ×3 → 3, ×4 → 6 … hasta 15 (pequeño: informa, no sustituye). */
export const comboBonus = (best: number) => (best < COMBO_BONUS_FROM ? 0 : Math.min(COMBO_BONUS_MAX, (best - COMBO_BONUS_FROM + 1) * 3))

// ── Cofre de fin de sesión ─────────────────────────────────────────────────────────────────────────────────────

/** Cofres de sesión por día (el resto de sesiones perfectas dan sus estrellas, pero no cofre). */
export const SESSION_CHESTS_PER_DAY = 3
/** Ejercicios mínimos para que una sesión perfecta dé cofre. */
export const CHEST_MIN_EXERCISES = 3
const CHEST_XP = [10, 15, 20] as const
/** XP que acompaña a un congelador (así el cofre siempre suma algo al objetivo). */
export const FREEZE_CHEST_XP = 5

export type ChestLoot = { kind: 'xp'; xp: number } | { kind: 'freeze'; xp: number }

/** Hash estable (FNV-1a) para elegir contenido de forma determinista. */
export function hashSeed(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

export interface ChestInput {
  stars: number
  total: number
  /** Cofres de sesión ya abiertos hoy. */
  chestsToday: number
  /** Congeladores guardados ahora. */
  freezes: number
  /** Racha actual (sin racha, un congelador no protege nada). */
  streak: number
  seed: string
}

/**
 * Cofre de la sesión: solo con 3 estrellas, al menos `CHEST_MIN_EXERCISES` ejercicios y por debajo del tope diario.
 * Contenido determinista por la semilla: un congelador (si cabe y hay racha que proteger) o 10/15/20 XP.
 */
export function sessionChest(c: ChestInput): ChestLoot | null {
  if (c.stars < 3 || c.total < CHEST_MIN_EXERCISES || c.chestsToday >= SESSION_CHESTS_PER_DAY) return null
  const h = hashSeed(c.seed)
  if (c.freezes < MAX_FREEZES && c.streak > 0 && h % 3 === 0) return { kind: 'freeze', xp: FREEZE_CHEST_XP }
  return { kind: 'xp', xp: CHEST_XP[h % CHEST_XP.length] }
}

/** Referencia del evento de XP del cofre: `session:<id>:<tipo>`. */
export const chestRef = (sessionId: string, loot: ChestLoot) => `session:${sessionId}:${loot.kind}`
export const isSessionChest = (e: { source: string; ref?: string }) => e.source === 'chest' && !!e.ref?.startsWith('session:')

/** Días en que un cofre dio un congelador (entran en `computeStreak` como congeladores extra). */
export const bonusFreezeDays = (events: { source: string; ref?: string; day: string }[]) =>
  events.filter((e) => isSessionChest(e) && e.ref!.endsWith(':freeze')).map((e) => e.day)

/** Referencia de la bonificación de combo de una sesión. */
export const comboRef = (sessionId: string) => `combo:${sessionId}`

export const newSessionId = (now = Date.now(), rand = Math.random) => `${now.toString(36)}${Math.floor(rand() * 36 ** 4).toString(36)}`

/** Mejor racha de aciertos a la primera en una lista de resultados en orden (para lecciones ya jugadas). */
export function bestComboOf(results: boolean[]): number {
  let best = 0
  let c = 0
  for (const ok of results) {
    c = nextCombo(c, ok)
    best = Math.max(best, c)
  }
  return best
}
