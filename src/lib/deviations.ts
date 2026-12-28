import type { Color } from './chess.ts'

/** Línea de repertorio mínima (ver RepertoireLine en db.ts). */
export interface RepLine {
  id: string
  name: string
  color: Color
  uci: string[]
}

export interface Deviation {
  lineId: string
  lineName: string
  /** Media jugada (índice) donde te saliste del repertorio. */
  ply: number
  expected: string
  played: string
}

/**
 * Primera jugada propia de una partida que se sale del repertorio mientras el rival seguía en él.
 * Si es el rival quien se sale primero, no hay desviación.
 */
export function findDeviation(game: string[], userColor: Color, lines: RepLine[]): Deviation | null {
  let cands = lines.filter((l) => l.color === userColor && l.uci.length > 0)
  for (let i = 0; i < game.length && cands.length; i++) {
    const mine = (i % 2 === 0) === (userColor === 'white')
    const live = cands.filter((l) => l.uci.length > i)
    if (!live.length) return null
    const same = live.filter((l) => l.uci[i] === game[i])
    if (!same.length) {
      if (!mine) return null
      const l = live[0]
      return { lineId: l.id, lineName: l.name, ply: i, expected: l.uci[i], played: game[i] }
    }
    cands = same
  }
  return null
}

/** Jugada del rival en una posición que tu repertorio prevé (NEW-009). `uci`: la partida hasta esa jugada incluida. */
export interface RivalReply {
  color: Color
  uci: string[]
}

/**
 * Jugadas del rival mientras la partida seguía tu repertorio, en orden. Solo cuentan las posiciones donde el
 * repertorio sigue (si tu línea ya acabó, no es un hueco). Para en la primera jugada del rival que no tienes
 * (un hueco) o cuando tú te sales.
 */
export function rivalReplies(game: string[], userColor: Color, lines: RepLine[]): RivalReply[] {
  const out: RivalReply[] = []
  let cands = lines.filter((l) => l.color === userColor && l.uci.length > 0)
  for (let i = 0; i < game.length; i++) {
    const live = cands.filter((l) => l.uci.length > i)
    if (!live.length) break
    const mine = (i % 2 === 0) === (userColor === 'white')
    if (!mine) out.push({ color: userColor, uci: game.slice(0, i + 1) })
    const same = live.filter((l) => l.uci[i] === game[i])
    if (!same.length) break
    cands = same
  }
  return out
}

/** Contador por posición de lo que te juegan (tabla `repReplies`): las partidas donde se vio, sin repetirlas. */
export interface ReplyRecord {
  /** `${color[0]}:${uci}` (como lineId) */
  id: string
  color: Color
  uci: string[]
  games: string[]
  lastAt: number
}

export const replyId = (color: Color, uci: string[]) => `${color[0]}:${uci.join(' ')}`

/** Suma la partida `gameId` a los contadores de sus jugadas del rival. Devuelve solo los registros que cambian. */
export function countReplies(existing: Map<string, ReplyRecord>, gameId: string, replies: RivalReply[], at: number): ReplyRecord[] {
  const changed: ReplyRecord[] = []
  for (const r of replies) {
    const id = replyId(r.color, r.uci)
    const old = existing.get(id)
    if (old?.games.includes(gameId)) continue
    const rec: ReplyRecord = old
      ? { ...old, games: [...old.games, gameId], lastAt: Math.max(old.lastAt, at) }
      : { id, color: r.color, uci: r.uci, games: [gameId], lastAt: at }
    existing.set(id, rec)
    changed.push(rec)
  }
  return changed
}

export interface ReplyStatus {
  id: string
  color: Color
  uci: string[]
  count: number
  /** Tu repertorio ya tiene esta jugada del rival. */
  covered: boolean
  /** Línea de tu repertorio que llega a esta posición (la primera). */
  lineId: string
}

/**
 * Estado actual de cada jugada registrada frente al repertorio de hoy: si la posición ya no está en tu repertorio
 * (borraste la línea o se acababa ahí), no cuenta.
 */
export function replyStatus(records: ReplyRecord[], lines: RepLine[]): ReplyStatus[] {
  const starts = (l: RepLine, u: string[]) => l.uci.length >= u.length && u.every((m, i) => l.uci[i] === m)
  const out: ReplyStatus[] = []
  for (const r of records) {
    const mine = lines.filter((l) => l.color === r.color)
    const before = r.uci.slice(0, -1)
    const parent = mine.find((l) => l.uci.length > before.length && starts(l, before))
    if (!parent) continue
    const covered = mine.some((l) => starts(l, r.uci))
    out.push({ id: r.id, color: r.color, uci: r.uci, count: r.games.length, covered, lineId: (covered ? mine.find((l) => starts(l, r.uci))! : parent).id })
  }
  return out
}

/** Huecos: lo que te juegan y no tienes, de lo más repetido a lo menos (a igualdad, lo más temprano). */
export function repertoireGaps(status: ReplyStatus[], maxPly = Infinity): ReplyStatus[] {
  return status.filter((s) => !s.covered && s.uci.length < maxPly).sort((a, b) => b.count - a.count || a.uci.length - b.uci.length)
}

/** Cobertura: de las jugadas distintas que te juegan dentro de unas líneas, cuántas tienes. */
export function coverage(status: ReplyStatus[], lineIds: Set<string>): { covered: number; total: number } {
  const mine = status.filter((s) => lineIds.has(s.lineId))
  return { covered: mine.filter((s) => s.covered).length, total: mine.length }
}

/**
 * Cuánto puede crecer el repertorio por nivel (riesgo de NEW-009): tope de líneas y profundidad máxima (medias
 * jugadas) de una respuesta nueva. Los repertorios del curso caben de sobra en su nivel.
 */
export const REP_LIMITS: Record<number, { lines: number; ply: number }> = {
  1: { lines: 20, ply: 10 },
  2: { lines: 40, ply: 14 },
  3: { lines: 60, ply: 18 },
  4: { lines: 90, ply: 24 },
  5: { lines: 130, ply: 30 },
}

export const repLimit = (level: number) => REP_LIMITS[level] ?? REP_LIMITS[1]

/** ¿Jugar otra cosa en esta media jugada era elegir otra apertura? (`line`, la que se enseña, y `start`, en SAN). */
export function isOpeningChoice(line: string[], ply: number, start: string): boolean {
  const s = start.split(' ')
  return ply < s.length && s.slice(0, ply + 1).every((m, i) => m === line[i])
}
