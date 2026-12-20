/**
 * Camino de lecciones (Diversión, Fase 4): cada nivel se parte en unidades (un pilar, como mucho `UNIT_MAX`
 * lecciones), cada unidad con un cofre a mitad y un jefe al final. Lógica pura: unidades, estrellas y estado de
 * los nodos; la pantalla (`features/lessons/LessonPath.tsx`) solo dibuja lo que sale de aquí.
 *
 * Sin muros: todos los nodos de lección se pueden abrir; «current» solo marca por dónde seguir.
 */

/** Lecciones como máximo por unidad (un pilar con más se parte en trozos parecidos). */
export const UNIT_MAX = 6

/** Orden de los pilares dentro de cada vuelta del camino. */
export const PILLAR_ORDER = ['TAC', 'CAL', 'FIN', 'EST', 'MED', 'ANA', 'APE'] as const

/** XP fijo y visible de cada recompensa del camino (nada de botín aleatorio). */
export const PATH_XP = { chest: 15, boss: 40 } as const

/** Prueba del jefe: puzzles de los temas de la unidad + una práctica (o un puzzle final más difícil). */
export const BOSS_PUZZLES = 5

export interface PathLesson {
  id: string
  level: number
  pillar: string
  puzzleThemes?: string[]
  practices?: { step: number }[]
}

export interface Unit {
  /** `<nivel>-<pilar>-<parte>`, p. ej. `1-TAC-1`; estable mientras no cambie el número de lecciones del pilar. */
  id: string
  level: number
  pillar: string
  /** Parte del pilar (1, 2…) y cuántas hay. */
  part: number
  parts: number
  /** Número de la unidad dentro del nivel (desde 1). */
  n: number
  lessons: string[]
  /** El cofre va después de esta cantidad de lecciones. */
  chestAfter: number
  /** Temas de puzzles de la unidad (para la prueba del jefe). */
  themes: string[]
  /** Prácticas jugables de la unidad, como id de tarjeta `lesson:<id>#<paso>`. */
  practices: string[]
}

/** Parte `n` elementos en trozos de como mucho `max`, lo más iguales posible (9 → 5 + 4). */
export function splitSizes(n: number, max = UNIT_MAX): number[] {
  if (n <= 0) return []
  const parts = Math.ceil(n / max)
  const base = Math.floor(n / parts)
  return Array.from({ length: parts }, (_, i) => base + (i < n % parts ? 1 : 0))
}

/**
 * Unidades de un nivel. Primero la parte 1 de cada pilar (en `PILLAR_ORDER`), luego las partes 2…: así el camino
 * alterna pilares en vez de hacer 9 lecciones de táctica seguidas.
 */
export function buildUnits(lessons: PathLesson[], level: number): Unit[] {
  const ofLevel = lessons.filter((l) => l.level === level).sort((a, b) => a.id.localeCompare(b.id))
  const order = [...PILLAR_ORDER, ...new Set(ofLevel.map((l) => l.pillar).filter((p) => !(PILLAR_ORDER as readonly string[]).includes(p)))]
  const byPillar: Unit[][] = []
  for (const pillar of order) {
    const list = ofLevel.filter((l) => l.pillar === pillar)
    const sizes = splitSizes(list.length)
    let at = 0
    byPillar.push(
      sizes.map((size, i) => {
        const chunk = list.slice(at, (at += size))
        return {
          id: `${level}-${pillar}-${i + 1}`,
          level,
          pillar,
          part: i + 1,
          parts: sizes.length,
          n: 0,
          lessons: chunk.map((l) => l.id),
          chestAfter: Math.ceil(chunk.length / 2),
          themes: [...new Set(chunk.flatMap((l) => l.puzzleThemes ?? []))],
          practices: chunk.flatMap((l) => (l.practices ?? []).map((p) => `lesson:${l.id}#${p.step}`)),
        }
      }),
    )
  }
  const out: Unit[] = []
  const rounds = Math.max(0, ...byPillar.map((u) => u.length))
  for (let r = 0; r < rounds; r++) for (const units of byPillar) if (units[r]) out.push({ ...units[r], n: out.length + 1 })
  return out
}

/** Estrellas de una lección (1–3) por los ejercicios acertados a la primera. Sin ejercicios, 3. */
export function lessonStars(firstTry: number, played: number): 1 | 2 | 3 {
  if (played <= 0) return 3
  const r = firstTry / played
  return r >= 0.999 ? 3 : r >= 0.6 ? 2 : 1
}

/** Resultado del jefe → estrellas (0 = no superado: se puede reintentar sin coste). */
export function bossStars(points: number, total: number): 0 | 1 | 2 | 3 {
  if (total <= 0) return 0
  const r = points / total
  return r >= 0.999 ? 3 : r >= 0.8 ? 2 : r >= 0.5 ? 1 : 0
}

/** Lo guardado del camino (ajuste sincronizado `path`). */
export interface PathSave {
  /** Cofres abiertos (id de unidad). */
  chests: string[]
  /** Jefes superados: mejores estrellas por unidad. */
  bosses: Record<string, number>
}
export const EMPTY_PATH: PathSave = { chests: [], bosses: {} }

/** Junta dos estados (sincronización): unión de cofres y las mejores estrellas. */
export function mergePath(a: PathSave, b: PathSave): PathSave {
  const bosses = { ...a.bosses }
  for (const [k, v] of Object.entries(b.bosses)) bosses[k] = Math.max(bosses[k] ?? 0, v)
  return { chests: [...new Set([...a.chests, ...b.chests])].sort(), bosses }
}

export interface PathInput {
  /** Lecciones terminadas con sus mejores estrellas (0 si se terminó antes de que hubiera estrellas → cuenta 1). */
  done: Map<string, number>
  /** Lecciones con algún ejercicio que FSRS pide repasar hoy. */
  due: Set<string>
  save: PathSave
}

export type NodeState = 'done' | 'current' | 'todo'

export type PathNode =
  | { kind: 'lesson'; id: string; state: NodeState; stars: number; cracked: boolean }
  /** `ready`: se puede abrir (ya hiciste las lecciones de antes); `opened`: abierto. */
  | { kind: 'chest'; id: string; state: NodeState; ready: boolean; opened: boolean }
  /** `ready`: todas las lecciones de la unidad hechas (se puede jugar antes, pero no es lo que toca). */
  | { kind: 'boss'; id: string; state: NodeState; ready: boolean; stars: number }

export interface UnitView {
  unit: Unit
  nodes: PathNode[]
  /** Lecciones hechas de la unidad. */
  doneCount: number
  /** Dominada: todas hechas, jefe superado y ninguna agrietada. */
  mastered: boolean
  cracked: number
}

/** Nodos de cada unidad con su estado; solo el primer nodo sin hacer de todo el nivel es `current`. */
export function pathView(units: Unit[], input: PathInput): UnitView[] {
  let currentSet = false
  const mark = (finished: boolean): NodeState => {
    if (finished) return 'done'
    if (currentSet) return 'todo'
    currentSet = true
    return 'current'
  }
  return units.map((unit) => {
    const nodes: PathNode[] = []
    unit.lessons.forEach((id, i) => {
      const isDone = input.done.has(id)
      nodes.push({ kind: 'lesson', id, state: mark(isDone), stars: isDone ? Math.max(1, input.done.get(id) ?? 0) : 0, cracked: isDone && input.due.has(id) })
      if (i + 1 === unit.chestAfter && unit.lessons.length > 1) {
        const ready = unit.lessons.slice(0, i + 1).every((l) => input.done.has(l))
        const opened = input.save.chests.includes(unit.id)
        nodes.push({ kind: 'chest', id: unit.id, ready, opened, state: opened ? 'done' : ready ? mark(false) : 'todo' })
      }
    })
    const doneCount = unit.lessons.filter((l) => input.done.has(l)).length
    const ready = doneCount === unit.lessons.length
    const stars = input.save.bosses[unit.id] ?? 0
    nodes.push({ kind: 'boss', id: unit.id, ready, stars, state: stars > 0 ? 'done' : ready ? mark(false) : 'todo' })
    const cracked = nodes.filter((n) => n.kind === 'lesson' && n.cracked).length
    return { unit, nodes, doneCount, mastered: ready && stars > 0 && cracked === 0, cracked }
  })
}

/** Unidad que contiene el nodo actual (para desplazar el mapa hasta ella), o la última si está todo hecho. */
export function currentUnit(view: UnitView[]): UnitView | undefined {
  return view.find((u) => u.nodes.some((n) => n.state === 'current')) ?? view[view.length - 1]
}

/** Desplazamiento horizontal del nodo `i` en el zigzag del camino, en unidades de −1 a 1. */
export function zigzag(i: number): number {
  return Math.round(Math.sin((i * Math.PI) / 3) * 100) / 100
}

/** Horas desde el último repaso para que una lección vencida se vea agrietada (no justo al terminarla con fallos). */
export const CRACK_AFTER_H = 12

/**
 * Lecciones «agrietadas»: alguna tarjeta suya vence ya (FSRS) y no se ha practicado en las últimas `CRACK_AFTER_H`
 * horas. `cards`: tarjetas de lección vencidas (las que deja el tope diario de repaso).
 */
export function crackedLessons(cards: { ref: string; due: number; card: { last_review?: Date | string | null } }[], now = Date.now()): Set<string> {
  const out = new Set<string>()
  for (const c of cards) {
    if (c.due > now) continue
    const last = c.card.last_review ? new Date(c.card.last_review).getTime() : 0
    if (now - last >= CRACK_AFTER_H * 3600_000) out.add(c.ref)
  }
  return out
}

/** Rating de los puzzles del jefe: el tuyo, dentro de la franja del nivel (un poco por debajo de su techo). */
export function bossRating(rating: number, level: { min: number; max: number }): number {
  const lo = Math.max(500, level.min)
  const hi = Number.isFinite(level.max) ? level.max - 100 : 2600
  return Math.round(Math.min(hi, Math.max(lo, rating)))
}

/** Tema de cada puzzle del jefe: los de la unidad en rueda; sin temas, cualquiera (`undefined`). */
export function bossThemes(unit: Pick<Unit, 'themes'>, n = BOSS_PUZZLES): (string | undefined)[] {
  return Array.from({ length: n }, (_, i) => (unit.themes.length ? unit.themes[i % unit.themes.length] : undefined))
}

/**
 * Ronda final del jefe: la práctica de la unidad; si no tiene, una del nivel de una lección que ya hiciste; si
 * tampoco, `null` (un puzzle final más difícil).
 */
export function bossFinal(unit: Unit, levelUnits: Unit[], done: Set<string>): string | null {
  if (unit.practices.length) return unit.practices[unit.practices.length - 1]
  for (const u of levelUnits)
    for (const p of u.practices) {
      const lessonId = /^lesson:(.+)#\d+$/.exec(p)?.[1]
      if (lessonId && done.has(lessonId)) return p
    }
  return null
}
