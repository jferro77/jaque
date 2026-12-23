/**
 * Diversión F7 · Competición (b): **amigos** (lógica pura). Cada jugador que quiere jugar con amigos publica una
 * tarjeta con su alias y su semana (XP, días, lecciones, puzzles, nivel y marco) y comparte un enlace con su código
 * de 6 caracteres. Solo hay personas reales que se han añadido con su código: nada de rivales simulados.
 * Tablas y RPC en `supabase/migrations/0008_friends.sql`; llamadas en `features/friends/friendsStore.ts`.
 */

export interface FriendCard {
  user_id: string
  code: string
  name: string
  /** Lunes de la semana de las cifras (AAAA-MM-DD). */
  week: string
  xp: number
  days: number
  lessons: number
  puzzles: number
  level: number
  frame: string
  /** Enseña a sus amigos su Elo, sus brillantes y sus partidas (apagado por defecto). */
  share_games: boolean
  /** Desde cuándo comparte (null = no). */
  share_since: string | null
  /** Anuncia en el tablón sus subidas y logros (permiso aparte). Sin valor: el servidor aún no tiene 0010. */
  share_feats?: boolean
  /** Elo estimado por la app; null si no lo comparte o aún no hay datos. */
  elo: number | null
  /** Brillantes publicados (los cuenta el servidor). */
  brilliants: number
  updated_at?: string
}

/** Sin 0/O ni 1/I/L, para dictarlo sin dudas. */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const CODE_RE = /^[ABCDEFGHJKMNPQRSTUVWXYZ2-9]{6}$/

export function newFriendCode(rand = Math.random): string {
  return Array.from({ length: 6 }, () => ALPHABET[Math.floor(rand() * ALPHABET.length)]).join('')
}

/** Lo escrito → código (mayúsculas, sin espacios ni guiones), o null si no puede serlo. */
export function parseFriendCode(input: string): string | null {
  const c = input.toUpperCase().replace(/[\s-]/g, '')
  return CODE_RE.test(c) ? c : null
}

/** Código escrito o enlace de invitación pegado (también dentro del mensaje entero) → código, o null. */
export function parseFriendInput(input: string): string | null {
  const link = /[?&]amigo=([^&#\s]+)/i.exec(input)
  return parseFriendCode(link ? link[1] : input)
}

/** Problema del alias (null si vale): 2–24 caracteres. */
export function aliasProblem(name: string): 'short' | 'long' | null {
  const n = name.trim()
  if (n.length < 2) return 'short'
  if (n.length > 24) return 'long'
  return null
}

export interface BoardRow {
  card: FriendCard
  /** XP de esta semana (0 si la tarjeta es de una semana anterior: aún no ha jugado esta). */
  xp: number
  days: number
  rank: number
  me: boolean
}

/**
 * Clasificación de la semana entre tú y tus amigos, por XP de esta semana (empate: más días, luego alias).
 * Las tarjetas de semanas anteriores cuentan como 0 (no han jugado aún esta semana).
 */
export function weekBoard(cards: FriendCard[], myId: string, week: string): BoardRow[] {
  const rows = cards.map((card) => {
    const now = card.week === week
    return { card, xp: now ? card.xp : 0, days: now ? card.days : 0, rank: 0, me: card.user_id === myId }
  })
  rows.sort((a, b) => b.xp - a.xp || b.days - a.days || a.card.name.localeCompare(b.card.name))
  rows.forEach((r, i) => (r.rank = i > 0 && r.xp === rows[i - 1].xp && r.days === rows[i - 1].days ? rows[i - 1].rank : i + 1))
  return rows
}

/** XP por persona de la meta común de la semana (≈ el objetivo «Normal» seis días). */
export const GROUP_GOAL_EACH = 300

/** Meta común (cooperativa): lo que lleváis entre todos frente a la meta del grupo. */
export function groupGoal(rows: BoardRow[]): { total: number; goal: number; progress: number } {
  const total = rows.reduce((n, r) => n + r.xp, 0)
  const goal = GROUP_GOAL_EACH * Math.max(1, rows.length)
  return { total, goal, progress: Math.min(1, total / goal) }
}
