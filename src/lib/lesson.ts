import { Chess, SQUARES } from 'chess.js'
import type { Lesson, LessonStep } from '../content/schema.ts'

const PILLARS = ['TAC', 'CAL', 'FIN', 'EST', 'MED', 'ANA']
const SQUARE_SET = new Set<string>(SQUARES)
const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0

/**
 * Valida estructura y legalidad (chess.js) de una lección.
 * Devuelve la lista de errores (vacía = válida). La comprobación con Stockfish
 * la hace scripts/validate-content.ts.
 */
export function validateLesson(l: unknown): string[] {
  const errs: string[] = []
  const lesson = l as Partial<Lesson>
  if (!lesson || typeof lesson !== 'object') return ['no es un objeto']
  if (!isStr(lesson.id) || !/^N[1-5]-(TAC|CAL|FIN|EST|MED|ANA)-\d{2}$/.test(lesson.id))
    errs.push(`id inválido: ${lesson.id}`)
  if (!isStr(lesson.title)) errs.push('falta title')
  if (!isStr(lesson.summary)) errs.push('falta summary')
  if (![1, 2, 3, 4, 5].includes(lesson.level as number)) errs.push('level debe ser 1–5')
  if (!PILLARS.includes(lesson.pillar as string)) errs.push('pillar inválido')
  if (lesson.id && lesson.level && lesson.pillar && !lesson.id.startsWith(`N${lesson.level}-${lesson.pillar}-`))
    errs.push('id no coincide con level/pillar')
  if (!Array.isArray(lesson.objectives) || !lesson.objectives.every(isStr)) errs.push('objectives inválido')
  if (!Array.isArray(lesson.steps) || lesson.steps.length === 0) errs.push('steps vacío')
  else lesson.steps.forEach((s, i) => errs.push(...validateStep(s).map((e) => `paso ${i + 1}: ${e}`)))
  return errs
}

function loadFen(fen: unknown, errs: string[]): Chess | null {
  if (!isStr(fen)) {
    errs.push('falta fen')
    return null
  }
  try {
    return new Chess(fen)
  } catch (e) {
    errs.push(`FEN inválido (${(e as Error).message})`)
    return null
  }
}

function playSans(chess: Chess, sans: unknown, errs: string[]) {
  if (!Array.isArray(sans) || sans.length === 0) {
    errs.push('lista de jugadas vacía')
    return
  }
  for (const san of sans) {
    try {
      chess.move(san as string)
    } catch {
      errs.push(`jugada ilegal "${san}" en ${chess.fen()}`)
      return
    }
  }
}

export function validateStep(s: LessonStep): string[] {
  const errs: string[] = []
  if (!isStr(s.text)) errs.push('falta text')
  for (const a of s.arrows ?? [])
    if (!/^[a-h][1-8][a-h][1-8]$/.test(a)) errs.push(`flecha inválida ${a}`)
  for (const h of s.highlights ?? []) if (!SQUARE_SET.has(h)) errs.push(`casilla inválida ${h}`)
  switch (s.type) {
    case 'explain':
      loadFen(s.fen, errs)
      break
    case 'demo': {
      const c = loadFen(s.fen, errs)
      if (c) playSans(c, s.moves, errs)
      if (s.notes && s.notes.length > s.moves.length) errs.push('más notas que jugadas')
      break
    }
    case 'guess': {
      const c = loadFen(s.fen, errs)
      if (c) playSans(c, s.solution, errs)
      if (s.solution?.length % 2 === 0) errs.push('la solución debe acabar en jugada del alumno')
      if (!isStr(s.success)) errs.push('falta success')
      break
    }
    case 'quiz':
      if (s.fen !== undefined) loadFen(s.fen, errs)
      if (!Array.isArray(s.options) || s.options.length < 2 || !s.options.every(isStr))
        errs.push('options necesita ≥ 2 textos')
      else if (!Number.isInteger(s.answer) || s.answer < 0 || s.answer >= s.options.length)
        errs.push('answer fuera de rango')
      if (!isStr(s.explanation)) errs.push('falta explanation')
      break
    default:
      errs.push(`tipo desconocido ${(s as { type: string }).type}`)
  }
  return errs
}

/** Posiciones (FEN antes de la jugada) de cada jugada del alumno en un paso "guess". */
export function guessUserPositions(fen: string, solution: string[]) {
  const chess = new Chess(fen)
  return solution.flatMap((san, i) => {
    const before = chess.fen()
    const m = chess.move(san)
    return i % 2 === 0 ? [{ fen: before, uci: m.from + m.to + (m.promotion ?? ''), san: m.san }] : []
  })
}
