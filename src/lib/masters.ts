import { Chess } from './chessjs.ts'

/**
 * NEW-010 «Adivina la jugada del maestro»: lógica pura. Las partidas están en src/content/masters.json (español)
 * y la traducción de nombres e ideas en src/i18n/en/masters.ts. El alumno adivina las jugadas del bando ganador
 * (`side`) desde la jugada `start` (medias jugadas ya hechas) hasta el final de `moves` (un tramo de 10–15).
 */

export interface MasterKey {
  /** Jugada en notación de partida: «17...Qxf3» o «12.O-O-O». */
  move: string
  /** Idea de la jugada, comentario original y breve. */
  idea: string
}

export interface MasterGame {
  id: string
  level: 3 | 4 | 5
  /** Apodo de la partida («La inmortal»). */
  name: string
  white: string
  black: string
  place: string
  year: number
  /** Bando que gana y cuyas jugadas se adivinan. */
  side: 'w' | 'b'
  /** Jugadas SAN desde la posición inicial, separadas por espacios; el tramo termina con la última. */
  moves: string
  /** Medias jugadas que se ven antes de empezar a adivinar. */
  start: number
  keys: MasterKey[]
}

export type MasterTranslation = Record<string, { name: string; black?: string; place?: string; keys: Record<string, string> }>

export interface MasterPly {
  /** Posición antes de la jugada. */
  fen: string
  san: string
  uci: string
  color: 'w' | 'b'
  /** «17...Qxf3» */
  label: string
}

export const MIN_GUESSES = 10
export const MAX_GUESSES = 15
/** Puntos por jugada adivinada. */
export const POINTS_MAX = 10

export const plyLabel = (ply: number, san: string) => `${Math.floor(ply / 2) + 1}${ply % 2 ? '...' : '.'}${san}`

/** Medias jugadas de la partida con su posición previa. Lanza un error si alguna jugada no es legal. */
export function masterPlies(game: Pick<MasterGame, 'moves'>): MasterPly[] {
  const chess = new Chess()
  return game.moves
    .trim()
    .split(/\s+/)
    .map((san, i) => {
      const fen = chess.fen()
      let m
      try {
        m = chess.move(san)
      } catch {
        throw new Error(`jugada ilegal ${plyLabel(i, san)}`)
      }
      return { fen, san: m.san, uci: m.from + m.to + (m.promotion ?? ''), color: m.color, label: plyLabel(i, m.san) }
    })
}

/** Índices de las medias jugadas que adivina el alumno. */
export function guessIndices(game: MasterGame, plies: MasterPly[]): number[] {
  return plies.flatMap((p, i) => (i >= game.start && p.color === game.side ? [i] : []))
}

/** Idea de cada media jugada clave, por índice. */
export function keyIdeas(game: MasterGame, plies: MasterPly[]): Map<number, string> {
  const byLabel = new Map(plies.map((p, i) => [p.label, i]))
  return new Map(game.keys.flatMap((k) => (byLabel.has(k.move) ? [[byLabel.get(k.move)!, k.idea] as [number, string]] : [])))
}

/** Partida en el idioma pedido: la traducción sustituye apodo, nombres de lugar y las ideas. */
export function localizeMaster(game: MasterGame, tr?: MasterTranslation): MasterGame {
  const x = tr?.[game.id]
  if (!x) return game
  return {
    ...game,
    name: x.name,
    black: x.black ?? game.black,
    place: x.place ?? game.place,
    keys: game.keys.map((k) => ({ ...k, idea: x.keys[k.move] ?? k.idea })),
  }
}

/** Errores de estructura (sin motor): legalidad, tramo, bando, momentos clave y traducción. */
export function masterErrors(games: MasterGame[], tr?: MasterTranslation): string[] {
  const errs: string[] = []
  const ids = new Set<string>()
  for (const g of games) {
    const e = (m: string) => errs.push(`${g.id}: ${m}`)
    if (!/^[a-z0-9-]+$/.test(g.id)) e('id no válido')
    if (ids.has(g.id)) e('id repetido')
    ids.add(g.id)
    if (![3, 4, 5].includes(g.level)) e('nivel fuera de N3–N5')
    if (g.side !== 'w' && g.side !== 'b') e('bando no válido')
    for (const k of ['name', 'white', 'black', 'place'] as const) if (!g[k]?.trim()) e(`falta ${k}`)
    let plies: MasterPly[]
    try {
      plies = masterPlies(g)
    } catch (x) {
      e((x as Error).message)
      continue
    }
    if (!Number.isInteger(g.start) || g.start < 0 || g.start >= plies.length) e('start fuera de la partida')
    else if (plies[g.start].color !== g.side) e('en start no mueve el bando ganador')
    if (plies.at(-1)?.color !== g.side) e('el tramo debe terminar con una jugada del bando ganador')
    const n = guessIndices(g, plies).length
    if (n < MIN_GUESSES || n > MAX_GUESSES) e(`${n} jugadas que adivinar (deben ser ${MIN_GUESSES}–${MAX_GUESSES})`)
    const labels = new Map(plies.map((p, i) => [p.label, i]))
    const seen = new Set<string>()
    for (const k of g.keys) {
      const i = labels.get(k.move)
      if (i === undefined) e(`momento clave ${k.move} no está en la partida`)
      else if (i < g.start || plies[i].color !== g.side) e(`momento clave ${k.move} no es una jugada que se adivina`)
      if (seen.has(k.move)) e(`momento clave ${k.move} repetido`)
      seen.add(k.move)
      if (!k.idea?.trim() || k.idea.length > 160) e(`idea de ${k.move} vacía o demasiado larga (máx. 160)`)
    }
    if (g.keys.length < 3) e('pocos momentos clave (mínimo 3)')
    if (tr) {
      const x = tr[g.id]
      if (!x) e('falta la traducción inglesa')
      else for (const k of g.keys) if (!x.keys[k.move]?.trim()) e(`falta la traducción de ${k.move}`)
    }
  }
  if (tr) for (const id of Object.keys(tr)) if (!ids.has(id)) errs.push(`traducción de una partida que no existe: ${id}`)
  return errs
}

/** Centipeones de una evaluación del motor (mate → ±10 000 menos la distancia). */
export function scoreCp(s: { cp?: number; mate?: number }): number {
  if (s.mate !== undefined) return s.mate > 0 ? 10_000 - s.mate : s.mate < 0 ? -10_000 - s.mate : -10_000
  return s.cp ?? 0
}

/** Puntos de una jugada según lo que pierde frente a la mejor del motor (la del maestro vale siempre el máximo). */
export function guessPoints(lossCp: number): number {
  if (lossCp <= 30) return 8
  if (lossCp <= 80) return 5
  if (lossCp <= 200) return 2
  return 0
}

export type GuessGrade = 'master' | 'good' | 'ok' | 'weak' | 'bad'

export function gradeOf(points: number): GuessGrade {
  return points >= POINTS_MAX ? 'master' : points >= 8 ? 'good' : points >= 5 ? 'ok' : points > 0 ? 'weak' : 'bad'
}

/** XP de una partida terminada: 5 por jugarla y 1 por cada 10 puntos. */
export const mastersXp = (score: number) => 5 + Math.round(score / POINTS_MAX)

/** Estrellas (0–3) de una partida. */
export function masterStars(score: number, max: number): number {
  const r = max ? score / max : 0
  return r >= 0.8 ? 3 : r >= 0.55 ? 2 : r >= 0.3 ? 1 : 0
}
