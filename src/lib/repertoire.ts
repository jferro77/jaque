import type { Color } from './chess.ts'
import { Chess } from './chessjs.ts'
import { WIN_SCORE } from './lesson.ts'

/**
 * Repertorios de aperturas del curso (src/content/repertoires.json): tipos y comprobaciones puras.
 * La comprobación con Stockfish la hace scripts/validate-content.ts usando `checkRepertoire(...).userMoves`.
 */

export type RepSlot = 'white' | 'vsE4' | 'vsD4'
export const SLOT_COLOR: Record<RepSlot, Color> = { white: 'white', vsE4: 'black', vsD4: 'black' }

export interface RepLine {
  /** Nombre corto de la línea ("Principal", "4.Cg5: Fried Liver"…). */
  name: string
  /** Jugadas en SAN inglesa desde la posición inicial, separadas por espacios. */
  san: string
  /** Idea de la línea, en español (se muestra en el entrenador). */
  note?: string
  /** Jugadas que tuvo antes esta línea: quien ya las guardó las sigue viendo, con su progreso, en lugar de las nuevas. */
  was?: string[]
}

/** La línea tal como la tiene el usuario: la de antes si la guardó, y si no la de ahora. `has` dice si tiene esas jugadas. */
export function lineAsSaved<T extends RepLine>(line: T, has: (san: string) => boolean): T {
  const old = has(line.san) ? undefined : line.was?.find(has)
  return old ? { ...line, san: old, note: undefined } : line
}

export interface RepOption {
  id: string
  level: number
  slot: RepSlot
  name: string
  eco: string
  idea: string
  /** La primera es la línea principal. */
  lines: RepLine[]
  /** Lecciones de ideas, planes y trampas de esta apertura. */
  lessons?: string[]
  /**
   * Notas por jugada clave (JQ-003): la clave son las jugadas en SAN inglesa desde el inicio hasta la jugada
   * del alumno incluida ("e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5"); el texto dice el porqué de esa jugada. Valen para
   * todas las líneas que pasan por ahí. Sin nota, el entrenador explica la jugada con `moveIdea`.
   */
  notes?: Record<string, string>
}

/** Longitud máxima de una nota por jugada (se lee en el móvil mientras se juega). */
export const MOVE_NOTE_MAX = 160

/** Nota de la jugada que cierra `sans` (SAN inglesa desde el inicio), si la opción tiene una. */
export function moveNote(o: Pick<RepOption, 'notes'> | undefined, sans: string[]): string | undefined {
  return o?.notes?.[sans.join(' ')]
}

/** Posición sin contadores de jugadas: dos órdenes de jugadas que transponen dan la misma clave. */
export const fenKey = (fen: string) => fen.split(' ').slice(0, 4).join(' ')

export const userColorOf = (slot: RepSlot) => (slot === 'white' ? 'w' : 'b')

export interface UserMove {
  fen: string
  san: string
  uci: string
  /** "opción/línea" donde aparece (para los mensajes). */
  where: string
}

/**
 * Estructura, legalidad y coherencia de una opción de repertorio:
 * - todas las líneas legales, empiezan como pide la casilla y acaban en jugada del alumno;
 * - sin líneas repetidas ni líneas que sean prefijo de otra (sobrarían en el entrenador);
 * - en cada posición (aunque se llegue por transposición) el alumno juega siempre lo mismo.
 * Devuelve los errores y las jugadas del alumno por posición, para comprobarlas con el motor.
 */
export function checkRepertoire(o: RepOption): { errors: string[]; userMoves: Map<string, UserMove> } {
  const errors: string[] = []
  const userMoves = new Map<string, UserMove>()
  if (!/^n[1-5]-(w|e4|d4)-[a-z0-9-]+$/.test(o.id)) errors.push(`id inválido: ${o.id}`)
  if (![1, 2, 3, 4, 5].includes(o.level) || !o.id.startsWith(`n${o.level}-`)) errors.push('level no coincide con el id')
  if (!['white', 'vsE4', 'vsD4'].includes(o.slot)) errors.push(`casilla inválida: ${o.slot}`)
  if (!o.name?.trim() || !o.idea?.trim()) errors.push('falta name o idea')
  if (!/^[A-E]\d\d$/.test(o.eco)) errors.push(`ECO inválido: ${o.eco}`)
  if (!Array.isArray(o.lines) || o.lines.length === 0) return { errors: [...errors, 'sin líneas'], userMoves }

  const user = userColorOf(o.slot)
  const first = o.slot === 'vsE4' ? 'e4' : o.slot === 'vsD4' ? 'd4' : o.lines[0].san.split(' ')[0]
  const names = new Set<string>()
  const seqs: string[][] = []
  for (const line of o.lines) {
    const tag = `${o.id}/${line.name}`
    if (!line.name?.trim()) errors.push(`${o.id}: línea sin nombre`)
    else if (names.has(line.name)) errors.push(`${tag}: nombre repetido`)
    names.add(line.name)
    const sans = line.san.trim().split(/\s+/)
    if (sans[0] !== first) errors.push(`${tag}: debe empezar por ${first}`)
    const chess = new Chess()
    const played: string[] = []
    for (const san of sans) {
      const before = chess.fen()
      let m
      try {
        m = chess.move(san)
      } catch {
        errors.push(`${tag}: jugada ilegal "${san}" tras ${played.join(' ') || 'el inicio'}`)
        break
      }
      played.push(m.san)
      if (m.san !== san) errors.push(`${tag}: escribe ${m.san} en vez de ${san}`)
      if (m.color !== user) continue
      const key = fenKey(before)
      const prev = userMoves.get(key)
      if (prev && prev.san !== m.san)
        errors.push(`${tag}: tras ${played.slice(0, -1).join(' ')} juega ${m.san}, pero ${prev.where} juega ${prev.san}`)
      else if (!prev) userMoves.set(key, { fen: before, san: m.san, uci: m.from + m.to + (m.promotion ?? ''), where: tag })
    }
    if (played.length === sans.length) {
      const lastByUser = (played.length % 2 === 1) === (user === 'w')
      if (!lastByUser) errors.push(`${tag}: debe acabar en jugada del alumno`)
      seqs.push(played)
    }
  }
  for (const [key, text] of Object.entries(o.notes ?? {})) {
    const k = key.trim().split(/\s+/)
    const tag = `${o.id}: nota "${key}"`
    if (key !== k.join(' ')) errors.push(`${tag}: separa las jugadas con un solo espacio`)
    else if (!seqs.some((seq) => k.length <= seq.length && k.every((m, i) => seq[i] === m)))
      errors.push(`${tag} no es el principio de ninguna línea`)
    else if ((k.length % 2 === 1) !== (user === 'w')) errors.push(`${tag} debe acabar en jugada del alumno`)
    if (!text?.trim()) errors.push(`${tag} está vacía`)
    else if (text.length > MOVE_NOTE_MAX) errors.push(`${tag} pasa de ${MOVE_NOTE_MAX} caracteres (${text.length})`)
  }
  for (const [i, a] of seqs.entries())
    for (const [j, b] of seqs.entries())
      if (i !== j && a.length <= b.length && a.every((m, k) => b[k] === m))
        errors.push(
          a.length === b.length
            ? i < j
              ? `${o.id}: "${o.lines[i].name}" y "${o.lines[j].name}" son la misma línea`
              : ''
            : `${o.id}: "${o.lines[i].name}" es el principio de "${o.lines[j].name}" (sobra)`,
        )
  return { errors: errors.filter(Boolean), userMoves }
}

/** Ids de lección enlazados que no existen. */
export function unknownLessons(options: RepOption[], lessonIds: Iterable<string>): string[] {
  const set = new Set(lessonIds)
  return options.flatMap((o) => (o.lessons ?? []).filter((l) => !set.has(l)).map((l) => `${o.id}: lección ${l} no existe`))
}

/**
 * Juzga una jugada de repertorio con el motor (puntuaciones desde el bando del alumno):
 * error si pierde más de `tolerance` cp frente a la mejor (salvo que siga ganando con claridad)
 * o si deja al alumno peor de `-floor` cp.
 */
export function assessRepMove(c: { san: string; best: number; played: number }, tolerance = 80, floor = 150) {
  const cap = (x: number) => Math.max(-WIN_SCORE, Math.min(WIN_SCORE, x))
  const loss = cap(c.best) - cap(c.played)
  if (loss > tolerance && c.played < WIN_SCORE) return `${c.san} pierde ${loss} cp frente a la mejor`
  if (c.played < -floor) return `${c.san} deja una posición de ${c.played} cp`
  return null
}
